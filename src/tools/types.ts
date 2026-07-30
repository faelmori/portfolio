import type { LucideIcon } from 'lucide-react'

/** IDs das categorias. Fonte da verdade em `categories.ts`. */
export type CategoryId =
  | 'utilidades'
  | 'ia'
  | 'negocios'
  | 'desenvolvimento'
  | 'marketing'
  | 'design'

/**
 * Metadados de uma ferramenta — o "cartão de visita" que alimenta a busca, os
 * filtros e o card na home. Fica em `meta.ts` (carregado adiantado, é leve);
 * o componente pesado vive em `Tool.tsx` e só é baixado ao abrir a ferramenta.
 */
export interface ToolMeta {
  /** Usado na URL: /ferramentas/<slug>. Único no projeto. */
  slug: string
  name: string
  /** Uma linha: o que a ferramenta faz, na língua de quem usa. */
  description: string
  category: CategoryId
  icon: LucideIcon
  /** Termos alternativos que a busca deve encontrar (sinônimos, siglas). */
  keywords?: string[]
  /** Destaca na home e ganha selo. */
  featured?: boolean
  /** Marca ferramentas que dependem de rede (API externa). */
  online?: boolean
}

/**
 * Props que toda ferramenta PODE receber.
 *
 * `initialValue` é o que faz a omnibox funcionar: o valor detectado chega já
 * preenchido e a ferramenta abre com o resultado pronto, sem a pessoa colar de
 * novo. Ferramentas que não têm entrada (ex.: gerador de UUID) simplesmente
 * ignoram a prop.
 */
export interface ToolProps {
  initialValue?: string
}

/** Ferramenta registrada: metadados + carregador do componente. */
export interface RegisteredTool extends ToolMeta {
  load: () => Promise<{ default: React.ComponentType<ToolProps> }>
}
