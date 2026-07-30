import { ArrowRight, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'
import { ToolCard } from '@/components/tools/ToolCard'
import { SITE } from '@/data/site'
import { PROJETOS } from '@/data/projetos'
import { TOOLS } from '@/tools/registry'

export default function Home() {
  const destaques = TOOLS.filter((t) => t.featured).slice(0, 4)
  const projetos = PROJETOS.filter((p) => p.destaque).slice(0, 2)

  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* Hero */}
      <section className="py-16 sm:py-24">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          {SITE.role}
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-5xl">
          {SITE.tagline}
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted">
          {SITE.description}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/ferramentas">
            <Button>
              <Wrench size={16} />
              Abrir as ferramentas
            </Button>
          </Link>
          <Link to="/projetos">
            <Button variant="outline">
              Ver os projetos
              <ArrowRight size={16} />
            </Button>
          </Link>
        </div>
      </section>

      {/* Ferramentas em destaque */}
      {destaques.length > 0 && (
        <section className="border-t border-line py-12">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="font-display text-xl font-bold text-ink">Ferramentas</h2>
            <span className="text-xs text-ink-subtle">{TOOLS.length} disponíveis</span>
            <Link
              to="/ferramentas"
              className="ml-auto text-xs font-semibold text-accent hover:underline"
            >
              Ver todas ›
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {destaques.map((t) => (
              <ToolCard key={t.slug} tool={t} />
            ))}
          </div>
        </section>
      )}

      {/* Projetos em destaque */}
      <section className="border-t border-line py-12">
        <div className="mb-4 flex items-center gap-2">
          <h2 className="font-display text-xl font-bold text-ink">Projetos</h2>
          <Link
            to="/projetos"
            className="ml-auto text-xs font-semibold text-accent hover:underline"
          >
            Ver todos ›
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {projetos.map((p) => (
            <Link
              key={p.slug}
              to="/projetos"
              className="rounded-xl border border-line bg-surface p-5 transition hover:border-line-strong hover:shadow-sm"
            >
              <h3 className="font-display text-lg font-bold text-ink">{p.nome}</h3>
              <p className="mt-1 text-sm text-ink-muted">{p.tagline}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded-md bg-raised px-2 py-1 font-mono text-[11px] text-ink-muted"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
