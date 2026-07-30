# Portfólio + Hub de Ferramentas

Site pessoal de Rafael Mori: projetos do ecossistema Kubex e um conjunto de
ferramentas gratuitas que rodam inteiras no navegador.

**Stack:** React 19 · Vite 8 · TypeScript · Tailwind CSS 4 · React Router 7

```bash
npm install
npm run dev      # http://localhost:5174 (e no IP da LAN, para testar no celular)
npm run build    # gera dist/
npm run preview  # serve o dist/
```

## Adicionar uma ferramenta

Não existe lista central para editar: o registry **descobre sozinho**
(`import.meta.glob`). Crie a pasta e pronto — ela aparece na home, na busca, no
filtro da categoria e ganha rota própria.

```
src/tools/<categoria>/<slug>/
├── meta.ts     # metadados (carregado adiantado — é leve)
└── Tool.tsx    # a ferramenta (export default; vira um chunk separado)
```

`meta.ts`:

```ts
import { Calculator } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'

export const meta: ToolMeta = {
  slug: 'minha-ferramenta',      // vira /ferramentas/minha-ferramenta
  name: 'Minha Ferramenta',
  description: 'Uma linha sobre o que ela faz.',
  category: 'utilidades',        // ver src/tools/categories.ts
  icon: Calculator,
  keywords: ['sinônimos', 'para', 'a busca'],
  featured: true,                // opcional: destaca na home
  online: true,                  // opcional: marca que usa rede
}
```

`Tool.tsx` exporta um componente sem props. A moldura (voltar, título, ícone,
categoria) vem pronta do `ToolShell` — cuide só do miolo, usando os primitivos de
`@/components/ui` (`Card`, `Field`, `Input`, `Result`, `CopyButton`…) para manter
a aparência consistente.

Categoria nova? Acrescente em `src/tools/categories.ts`.

## Estrutura

```
src/
├── components/
│   ├── layout/    Header, Footer
│   ├── tools/     ToolCard, ToolShell
│   └── ui/        primitivos compartilhados
├── data/          site.ts (identidade), projetos.ts (portfólio)
├── hooks/         useTheme, useCopy
├── pages/         Home, Ferramentas, ToolPage, Projetos, Sobre, Contato
└── tools/         registry.ts + uma pasta por ferramenta
```

## Ferramentas atuais (25)

| Categoria | Ferramentas |
| --- | --- |
| Utilidades | Conversor de Unidades · Buscador de CEP · Cronômetro e Pomodoro · Gerador de QR Code |
| IA | Contador de Tokens · Custo de IA |
| Negócios | QR Code PIX · Juros Compostos · Financiamento SAC × Price · CPF/CNPJ · Markup e Margem |
| Desenvolvimento | Formatador JSON · Formatador SQL · Regex Tester · Base64 · UUID · JWT · Timestamp · Hash SHA · CSV para JSON · Expressão Cron · Comparar Textos |
| Marketing | LTV e CAC |
| Design | Cores e Paletas |

## Três modos de navegação

Um alternador discreto troca a leitura do mesmo registry (preferência salva):

- **Omnibox** (padrão) — cole qualquer coisa; a detecção (`lib/detect.ts`) descobre
  o formato e roda a ferramenta certa ali mesmo, sem navegar.
- **Índice** — linhas densas, busca por relevância, teclado primeiro.
- **Bancada** — várias ferramentas abertas lado a lado, fixadas entre visitas.

O que faz isso funcionar sem duplicar código é `ToolProps.initialValue`: uma
implementação de cada ferramenta, três apresentações.

## Testes

```bash
npx vitest run
```

Cobrem o que falha em silêncio: a detecção da omnibox (incluindo falsos
positivos), o payload do PIX (TLV + CRC-16, com o vetor de referência) e o
parser de cron.

## Decisões

- **Registry auto-descoberto** — adicionar ferramenta não deve exigir editar
  cinco arquivos. O custo de esquecer um registro é uma ferramenta invisível.
- **Um chunk por ferramenta** — quem abre o conversor de unidades não baixa o
  código do regex tester.
- **Estado da busca na URL** (`?q=&categoria=`) — filtro vira link
  compartilhável e sobrevive ao F5.
- **Tudo no cliente** — nenhuma ferramenta envia dados para servidor. A única
  exceção é o buscador de CEP (consulta o ViaCEP), sinalizada com o ícone de rede
  no card.
- **Tokens semânticos de cor** (`bg-surface`, `text-ink`) definidos em
  `index.css` — trocar a paleta é mexer em um arquivo, e o dark mode acompanha.

## A ligar depois

O GNyx entra como backend (autenticação, área logada, formulário de contato
persistido). Hoje o site é 100% estático — o mesmo padrão do Cozinha Pass serve
aqui: build servido pelo gateway na mesma origem, sem CORS.
