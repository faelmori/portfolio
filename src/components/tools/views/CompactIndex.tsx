import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { activeCategories, toolsByCategory } from '@/tools/registry'

/**
 * Catálogo em linhas densas — deliberadamente o oposto do grid de cards que todo
 * site de ferramentas usa. Varre-se rápido e cabe muito mais na tela.
 */
export function CompactIndex({ titulo }: { titulo?: string }) {
  const categorias = activeCategories()

  return (
    <section>
      {titulo && (
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          {titulo}
        </h2>
      )}
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {categorias.map((c) => {
          const tools = toolsByCategory(c.id)
          return (
            <div key={c.id}>
              <div className="mb-1.5 flex items-center gap-2 border-b border-line pb-1.5">
                <c.icon size={13} className={c.tint.fg} />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  {c.label}
                </h3>
                <span className="ml-auto font-mono text-[11px] text-ink-subtle">
                  {tools.length}
                </span>
              </div>
              <ul>
                {tools.map((t) => (
                  <li key={t.slug}>
                    <Link
                      to={`/ferramentas/${t.slug}`}
                      className={cn(
                        'group flex items-baseline gap-2 rounded px-1 py-1 -mx-1',
                        'transition-colors hover:bg-raised',
                      )}
                    >
                      <span className="text-sm text-ink group-hover:text-accent">
                        {t.name}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-xs text-ink-subtle">
                        {t.description}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}
