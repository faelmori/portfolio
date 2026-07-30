/**
 * Projetos exibidos em /projetos.
 *
 * Dados editáveis — ajuste textos, links e destaques à vontade; a página se
 * adapta (filtros e contagens saem daqui). `destaque: true` sobe para a home.
 */

export type ProjetoStatus = 'ativo' | 'em-construcao' | 'biblioteca'

export interface Projeto {
  slug: string
  nome: string
  /** Uma linha: o que é, para quem lê rápido. */
  tagline: string
  /** Dois a três parágrafos curtos — o "porquê" e o que tem de interessante. */
  descricao: string
  stack: string[]
  repo?: string
  site?: string
  status: ProjetoStatus
  destaque?: boolean
}

export const PROJETOS: Projeto[] = [
  {
    slug: 'gnyx',
    nome: 'GNyx',
    tagline: 'Gateway e plataforma de backend do ecossistema Kubex.',
    descricao:
      'Servidor gateway em Go que concentra autenticação, integrações com plataformas externas, fluxos de IA e a superfície HTTP dos produtos. Serve APIs e SPAs na mesma origem, com middleware de rate limit, circuit breaker e observabilidade.',
    stack: ['Go', 'Gin', 'PostgreSQL', 'Genkit'],
    repo: 'https://github.com/kubex-ecosystem/gnyx',
    status: 'ativo',
    destaque: true,
  },
  {
    slug: 'cozinha-pass',
    nome: 'Cozinha Pass',
    tagline: 'Gestão de pedidos para cozinha compartilhada (KDS multi-locatária).',
    descricao:
      'Sistema de expedição para cozinhas industriais onde várias marcas dividem a mesma estrutura. Quadro de pedidos, estoque com ficha técnica e baixa automática, caixa de entrada unificada por canal e copilotos de IA que sugerem reposição e respostas ao cliente.',
    stack: ['React', 'TypeScript', 'Vite', 'Go'],
    status: 'ativo',
    destaque: true,
  },
  {
    slug: 'domus',
    nome: 'Domus',
    tagline: 'Camada de persistência e schema do ecossistema.',
    descricao:
      'Dono do schema e dos stores: define as entidades, aplica extensões de banco e expõe um cliente tipado para os serviços consumirem. Inclui um cofre cifrado para credenciais de integração.',
    stack: ['Go', 'PostgreSQL', 'pgx'],
    status: 'ativo',
  },
  {
    slug: 'ethyr',
    nome: 'Ethyr',
    tagline: 'Biblioteca de infraestrutura transversal: fluxo, FSM e segurança.',
    descricao:
      'O alicerce compartilhado. Traz um motor de fluxo reativo com máquinas de estado atômicas (bitflags com CAS), primitivas de criptografia e armazenamento de segredos, além dos contratos do plano cognitivo de IA.',
    stack: ['Go', 'FSM', 'XChaCha20-Poly1305'],
    status: 'biblioteca',
  },
  {
    slug: 'kbx',
    nome: 'KBX',
    tagline: 'Camada unificada de provedores de LLM.',
    descricao:
      'Abstrai os provedores de IA atrás de uma interface só, com streaming, contabilidade de tokens e suporte a chave do próprio usuário (BYOK). É o que permite trocar de modelo sem reescrever o produto.',
    stack: ['Go', 'LLM', 'Streaming'],
    status: 'biblioteca',
  },
  {
    slug: 'xtui',
    nome: 'XTUI',
    tagline: 'Biblioteca de interfaces de terminal em Go.',
    descricao:
      'TUI de alto desempenho e uso simples, para construir ferramentas de linha de comando com interface rica sem sair do Go.',
    stack: ['Go', 'TUI'],
    repo: 'https://github.com/kubex-ecosystem/xtui',
    status: 'biblioteca',
  },
  {
    slug: 'byte-sleuth',
    nome: 'Byte Sleuth',
    tagline: 'Auditoria de caracteres invisíveis e suspeitos em código.',
    descricao:
      'Varre arquivos atrás de caracteres ocultos — zero-width, homoglifos, marcas de direção — que passam despercebidos em revisão e viram bug ou brecha de segurança.',
    stack: ['Go', 'CLI', 'Segurança'],
    status: 'biblioteca',
  },
  {
    slug: 'getl',
    nome: 'GETL',
    tagline: 'Pipelines de extração e transformação de dados.',
    descricao:
      'Ferramenta de ETL do ecossistema: move e normaliza dados entre origens heterogêneas para alimentar catálogo e análises.',
    stack: ['Go', 'ETL'],
    status: 'em-construcao',
  },
]

export const STATUS_LABEL: Record<ProjetoStatus, string> = {
  ativo: 'Em produção',
  'em-construcao': 'Em construção',
  biblioteca: 'Biblioteca',
}
