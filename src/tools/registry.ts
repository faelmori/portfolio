import type { CategoryId, RegisteredTool, ToolMeta, ToolProps } from './types'
import { CATEGORIES } from './categories'

/**
 * REGISTRY AUTO-DESCOBERTO
 *
 * Adicionar uma ferramenta = criar `src/tools/<categoria>/<slug>/` com dois
 * arquivos: `meta.ts` (export const meta) e `Tool.tsx` (export default). Nada
 * mais precisa ser editado — nem lista, nem rota, nem import.
 *
 * Os metadados entram adiantados (são leves e alimentam busca/filtros); o
 * componente é um import dinâmico, então cada ferramenta vira seu próprio chunk
 * e só é baixada quando aberta.
 */
const metaModules = import.meta.glob<{ meta: ToolMeta }>('./*/*/meta.ts', {
  eager: true,
})
const componentModules = import.meta.glob<{ default: React.ComponentType<ToolProps> }>(
  './*/*/Tool.tsx',
)

function buildRegistry(): RegisteredTool[] {
  const tools: RegisteredTool[] = []

  for (const [metaPath, mod] of Object.entries(metaModules)) {
    const dir = metaPath.replace(/\/meta\.ts$/, '')
    const load = componentModules[`${dir}/Tool.tsx`]

    if (!load) {
      // Falha barulhenta em dev: meta sem componente é erro de estrutura, não
      // algo para descobrir no runtime com uma tela branca.
      console.error(`[registry] ${dir}: meta.ts sem Tool.tsx correspondente`)
      continue
    }
    tools.push({ ...mod.meta, load })
  }

  return tools.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
}

export const TOOLS: RegisteredTool[] = buildRegistry()

const BY_SLUG = new Map(TOOLS.map((t) => [t.slug, t]))

export function getTool(slug: string): RegisteredTool | undefined {
  return BY_SLUG.get(slug)
}

export function toolsByCategory(category: CategoryId): RegisteredTool[] {
  return TOOLS.filter((t) => t.category === category)
}

/** Categorias que de fato têm ferramentas — evita seção vazia na home. */
export function activeCategories() {
  return CATEGORIES.filter((c) => TOOLS.some((t) => t.category === c.id))
}

/** Normaliza para busca: minúsculas e sem acento ("json" acha "JSON", "ia" acha "IA"). */
function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

/**
 * Busca por nome, descrição e palavras-chave. Ordena por relevância: quem casa
 * no começo do nome vem antes de quem casa só na descrição.
 */
export function searchTools(query: string, tools: RegisteredTool[] = TOOLS) {
  const q = normalize(query.trim())
  if (!q) return tools

  const terms = q.split(/\s+/)

  return tools
    .map((tool) => {
      const name = normalize(tool.name)
      const desc = normalize(tool.description)
      const keys = (tool.keywords ?? []).map(normalize).join(' ')

      let score = 0
      for (const term of terms) {
        if (name.startsWith(term)) score += 10
        else if (name.includes(term)) score += 6
        else if (keys.includes(term)) score += 4
        else if (desc.includes(term)) score += 2
        else return null // todo termo precisa casar em algum campo
      }
      return { tool, score }
    })
    .filter((r): r is { tool: RegisteredTool; score: number } => r !== null)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.tool)
}
