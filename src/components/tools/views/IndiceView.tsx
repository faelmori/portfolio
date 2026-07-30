import { Search, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { EmptyState } from '@/components/ui'
import { activeCategories, searchTools, TOOLS, toolsByCategory } from '@/tools/registry'

/**
 * Índice denso, teclado primeiro. Sem cards: linhas. A busca filtra na hora e o
 * agrupamento por categoria some quando há consulta (resultado plano ordenado
 * por relevância).
 */
export function IndiceView() {
  const [q, setQ] = useState('')
  const categorias = activeCategories()
  const resultados = useMemo(() => searchTools(q), [q])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="search"
            autoFocus
            placeholder="filtrar…"
            aria-label="Filtrar ferramentas"
            className="h-11 w-full rounded-lg border border-line bg-surface pl-9 pr-3 font-mono text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
          />
        </div>
        <p className="mt-2 font-mono text-[11px] text-ink-subtle">
          {q ? `${resultados.length} de ${TOOLS.length}` : `${TOOLS.length} ferramentas`}
        </p>
      </div>

      {q ? (
        resultados.length > 0 ? (
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {resultados.map((t) => (
              <li key={t.slug}>
                <Linha slug={t.slug} nome={t.name} descricao={t.description} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<SearchX size={32} />}
            title="Nada encontrado"
            hint={`Nenhuma ferramenta casa com "${q}".`}
          />
        )
      ) : (
        <div className="flex flex-col gap-7">
          {categorias.map((c) => {
            const tools = toolsByCategory(c.id)
            return (
              <section key={c.id}>
                <div className="mb-2 flex items-center gap-2">
                  <c.icon size={14} className={c.tint.fg} />
                  <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-ink-muted">
                    {c.label}
                  </h2>
                  <span className="h-px flex-1 bg-line" />
                  <span className="font-mono text-[11px] text-ink-subtle">{tools.length}</span>
                </div>
                <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
                  {tools.map((t) => (
                    <li key={t.slug}>
                      <Linha slug={t.slug} nome={t.name} descricao={t.description} />
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Linha({
  slug,
  nome,
  descricao,
}: {
  slug: string
  nome: string
  descricao: string
}) {
  return (
    <Link
      to={`/ferramentas/${slug}`}
      className={cn(
        'group flex items-baseline gap-3 px-3 py-2.5 transition-colors hover:bg-raised',
      )}
    >
      <span className="w-44 shrink-0 truncate text-sm font-medium text-ink group-hover:text-accent">
        {nome}
      </span>
      <span className="min-w-0 flex-1 truncate text-xs text-ink-muted">{descricao}</span>
      <span className="hidden shrink-0 font-mono text-[11px] text-ink-subtle sm:block">
        /{slug}
      </span>
    </Link>
  )
}
