# Roadmap — portfólio + hub de ferramentas

Documento de planejamento. Nada aqui está implementado; a ordem é sugestão, com
o *porquê* de cada etapa registrado para a decisão ser revisável depois.

## Contexto de implantação

```
Vercel (estático)                        Koyeb
├── portfolio        ─┐
├── cloud-kitchen    ─┤
├── (outros 3 labs)  ─┼──── HTTPS ────►  gnyx  ────► PostgreSQL
                      ┘                  (1 instância pública)
```

Cinco frontends estáticos consumindo **um único gnyx público**. Tudo pessoal,
para demonstração e laboratório.

Duas consequências que orientam o resto:

1. **O gnyx deixa de ser local.** Passa a ter superfície pública com as chaves de
   IA do dono dentro. As garantias precisam ser estruturais, não convenção.
2. **Os frontends são estáticos.** Não há servidor para reescrever rota nem
   renderizar HTML — o que a Vercel entrega é arquivo.

---

## Etapa 0 — Destravar o deploy

O que impede subir sem quebrar ou expor. Deveria vir antes de qualquer coisa.

### 0.1 Rewrite de SPA (portfolio e cloud-kitchen)

**Problema:** abrir `/ferramentas/pix` direto, ou dar F5 nela, retorna **404**. A
Vercel procura um arquivo nesse caminho e não existe — só `index.html`.

**Correção:** `vercel.json` na raiz de cada frontend, mandando toda rota que não
seja arquivo para o `index.html`, preservando `/assets`.

**Verificação:** depois do deploy, acessar uma rota profunda direto pela URL, não
navegando pelo site.

### 0.2 CORS por allowlist no gnyx

**Problema:** `allowAllCORS` (`internal/runtime/wire/http_wire.go:45`) devolve
`Access-Control-Allow-Origin` refletindo **qualquer** origem. Com o gnyx público,
qualquer página da internet pode chamá-lo pelo navegador e sondar `/config`.

**Correção:** lista de origens permitidas por env
(`KUBEX_GNYX_ALLOWED_ORIGINS`, separada por vírgula) com as 5 URLs conhecidas
mais `localhost` em desenvolvimento. Origem fora da lista não recebe o header.

**Nota:** CORS é proteção de *navegador*, não de servidor — não substitui as
guardas abaixo, complementa.

### 0.3 Rate limit por IP nas rotas públicas

**Problema:** o `RateLimiter` existente é *por provider* (throttle das chamadas
LLM). Não há limite por cliente nas rotas públicas — nada impede alguém de
martelar `/unified` ou `/config`.

**Correção:** middleware de limite por IP nas rotas públicas de IA, com teto
folgado (uso legítimo é humano digitando) e resposta `429` explícita.

### 0.4 Publicar as correções de BYOK

**Estado:** ambas prontas e testadas, porém **locais**.

| Repo | Branch | O que resolve |
| --- | --- | --- |
| `kbx` | `fix/byok-per-request-key` | `Headers` era ignorado pelos 4 providers; agora a chave do usuário é usada de fato |
| `gnyx` | `fix/unified-byok-required` | `/unified` era público e ignorava `api_key`; agora exige (401 fail-closed) e injeta a chave |

**Ordem de merge:** `kbx` antes de `gnyx` — sem a correção da lib, a chave do
usuário chega no gnyx e morre ali.

**Atenção ao subir na Koyeb:** com `KUBEX_GNYX_AI_REQUIRE_BYOK` no padrão
(`true`), toda IA exige chave do visitante. É o comportamento correto para um
endpoint público. O botão genérico de copiloto do Cozinha Pass passa a pedir
chave; os copilotos `/ck/copilot/*` não mudam (são autenticados).

### 0.5 Higiene de implantação

- **Cold start:** a instância pode dormir e demorar alguns segundos no primeiro
  acesso. O portfólio funciona 100% sem o gnyx (todas as 25 ferramentas são
  client-side) — manter assim, com IA como enriquecimento opcional, evita que a
  latência do backend apareça na primeira impressão.
- **Segredos:** as chaves de provider e a `KUBEX_GNYX_INTEGRATION_KEY` vão em
  variáveis de ambiente da Koyeb, nunca em arquivo versionado.
- **Healthcheck:** apontar para `/api/v1/healthz` (leve, não toca o banco).

---

## Etapa 1 — Descoberta e compartilhamento

**A tese:** as 25 ferramentas são o canal de aquisição do portfólio, não um
acessório. Quem procura "gerador de QR code PIX" chega pela ferramenta e *depois*
descobre o autor e os outros projetos. É o motor da divulgação.

### 1.1 Meta tags dinâmicas por rota *(decidido)*

Cada ferramenta define seu `<title>` e `<meta description>` a partir do próprio
`meta.ts` — que já tem nome e descrição. Sem dependência nova: dá para escrever
um hook pequeno que ajusta `document.title` e as tags OG na navegação.

Ganho imediato: aba do navegador com nome certo, histórico legível, e preview
melhor quando o link é compartilhado.

**Limitação aceita conscientemente:** sendo SPA renderizada no cliente, o
buscador e a maioria dos raspadores de preview veem o HTML inicial, não o
resultado. Portanto o ranqueamento orgânico por ferramenta fica limitado, e o
preview em redes que não executam JavaScript continua genérico.

**Porta aberta:** se um dia a descoberta orgânica virar objetivo, o passo é
pré-renderizar as rotas no build (`vite-react-ssg` ou equivalente) — continua
estático na Vercel, sem servidor, e transforma cada ferramenta numa página
indexável. Não é preciso decidir agora; a arquitetura atual (registry com
metadados) já tem tudo que esse passo consumiria.

### 1.2 Imagem de compartilhamento

Uma imagem OG padrão do site resolve o essencial. Por ferramenta seria melhor,
mas exige geração no build — só vale junto com o pré-render.

### 1.3 `sitemap.xml` e `robots.txt`

Baratos e independentes do pré-render: o sitemap pode ser gerado no build a
partir do registry (as rotas já são conhecidas). Ajuda o buscador a *encontrar*
as URLs, mesmo que o conteúdo dependa de JS.

---

## Etapa 2 — O portfólio como hub

O visitante que chegou pela ferramenta precisa de um caminho até o resto.

### 2.1 Separar Projetos de Labs

Hoje `data/projetos.ts` mistura produto em operação com biblioteca. Com 5 sites
no ar, vale distinguir:

- **Projetos** — o que tem uso real (Cozinha Pass, gnyx…)
- **Labs** — experimentos e demos, sem promessa de estabilidade

Muda o contrato de expectativa: um lab pode estar quebrado sem ser um demérito.

### 2.2 Link vivo + estado

Cada projeto com demo no ar ganha link direto. Vale mostrar se está de pé — mas
com cuidado: um *ping* no carregamento de toda visita acorda a instância e
polui métrica. Um selo estático "demo disponível" costuma bastar.

### 2.3 Chamada cruzada discreta

No rodapé das ferramentas, uma linha do tipo "outra ferramenta do mesmo autor" ou
link para os projetos. Discreto — quem veio usar a ferramenta veio usar a
ferramenta; a descoberta é subproduto, não pedágio.

---

## Etapa 3 — Continuar o catálogo

Do plano original de ferramentas, o que segue pendente:

**Fase 2 — rede sem chave** (APIs públicas gratuitas)
Conversor de moeda · CNPJ, feriados, DDD e tabela FIPE via BrasilAPI.
Baixo esforço, e amplia o alcance de busca (termos muito procurados).

**Fase 3 — IA por BYOK** (o diferencial)
Decidido: **camada sobre as ferramentas existentes**, não cards separados.
O Regex Tester ganha "explique esta expressão"; o JSON, "o que é este payload";
o SQL, "linguagem natural → query". Custo zero para o dono (chave é do
visitante), e cada ferramenta fica melhor em vez de competir com um chat.

Depende da Etapa 0.4 estar publicada.

**Ainda em aberto do levantamento:** Salário líquido CLT é a de maior busca, mas
depende de tabelas INSS/IRRF que mudam. Só fazer com fonte verificável e **data
de referência visível na tela** — caso contrário vira ferramenta que erra em
silêncio.

---

## Etapa 4 — Medir

Sem saber o que as pessoas usam, as próximas ferramentas viram palpite.

Analytics sem cookie e sem dado pessoal (Plausible, Umami ou o próprio gnyx
registrando apenas contagem por slug). O que importa saber: quais ferramentas
são abertas, quais buscas na omnibox **não** encontram nada (isso é a lista de
próximas ferramentas, escrita pelos visitantes), e de onde vem o tráfego.

---

## Riscos registrados

| Risco | Mitigação |
| --- | --- |
| Chave de IA do dono consumida por terceiros | BYOK fail-closed (Etapa 0.4) — já resolvido, falta publicar |
| gnyx como proxy aberto para qualquer site | CORS por allowlist (0.2) + rate limit (0.3) |
| Deep link quebrado nas 5 páginas | Rewrite de SPA (0.1) |
| Instância única como ponto de falha dos 5 sites | Frontends funcionam sem backend; IA é enriquecimento |
| Ferramenta financeira desatualizada silenciosamente | Data de referência visível; não publicar o que não dá para verificar |
