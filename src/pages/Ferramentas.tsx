import { Search, SearchX, X } from 'lucide-react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { ToolCard } from '@/components/tools/ToolCard'
import { EmptyState } from '@/components/ui'
import { activeCategories, searchTools, TOOLS, toolsByCategory } from '@/tools/registry'
import type { CategoryId } from '@/tools/types'

export default function Ferramentas() {
  // Estado na URL: um filtro/busca vira link compartilhável e sobrevive ao F5.
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const category = (params.get('categoria') as CategoryId | null) ?? null

  const categories = useMemo(activeCategories, [])

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const base = category ? toolsByCategory(category) : TOOLS
  const results = useMemo(() => searchTools(query, base), [query, base])

  // Sem busca e sem filtro → visão agrupada por categoria (varredura visual).
  const grouped = !query && !category

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">
          Ferramentas
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {TOOLS.length} utilitários gratuitos que rodam no seu navegador — sem cadastro,
          sem enviar seus dados para lugar nenhum.
        </p>
      </header>

      {/* Busca */}
      <div className="relative mt-6">
        <Search
          size={17}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setParam('q', e.target.value || null)}
          placeholder="Buscar ferramenta…"
          aria-label="Buscar ferramenta"
          className="h-12 w-full rounded-xl border border-line bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
        />
        {query && (
          <button
            onClick={() => setParam('q', null)}
            aria-label="Limpar busca"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink"
          >
            <X size={17} />
          </button>
        )}
      </div>

      {/* Filtro por categoria */}
      <div className="mt-4 flex flex-wrap gap-2">
        <Chip active={!category} onClick={() => setParam('categoria', null)}>
          Todas
        </Chip>
        {categories.map((c) => (
          <Chip
            key={c.id}
            active={category === c.id}
            onClick={() => setParam('categoria', category === c.id ? null : c.id)}
          >
            {c.label}
          </Chip>
        ))}
      </div>

      {/* Resultados */}
      {grouped ? (
        <div className="mt-8 flex flex-col gap-10">
          {categories.map((c) => {
            const tools = toolsByCategory(c.id)
            return (
              <section key={c.id}>
                <div className="mb-3 flex items-center gap-2">
                  <h2 className="font-display text-lg font-bold text-ink">{c.label}</h2>
                  <span className="text-xs text-ink-subtle">{tools.length}</span>
                  <button
                    onClick={() => setParam('categoria', c.id)}
                    className="ml-auto text-xs font-semibold text-accent hover:underline"
                  >
                    Ver todas ›
                  </button>
                </div>
                <Grid tools={tools} />
              </section>
            )
          })}
        </div>
      ) : results.length > 0 ? (
        <div className="mt-8">
          <p className="mb-3 text-xs text-ink-subtle">
            {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
          </p>
          <Grid tools={results} />
        </div>
      ) : (
        <EmptyState
          icon={<SearchX size={36} />}
          title="Nenhuma ferramenta encontrada"
          hint={`Nada casou com "${query}". Tente outro termo ou remova o filtro de categoria.`}
        />
      )}
    </div>
  )
}

function Grid({ tools }: { tools: ReturnType<typeof toolsByCategory> }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {tools.map((tool) => (
        <ToolCard key={tool.slug} tool={tool} />
      ))}
    </div>
  )
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'rounded-full border px-3.5 py-1.5 text-xs font-medium transition',
        active
          ? 'border-accent bg-accent text-accent-ink'
          : 'border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}
