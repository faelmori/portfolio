import { ExternalLink } from 'lucide-react'
import { GithubIcon } from '@/components/ui/BrandIcons'
import { cn } from '@/lib/cn'
import { PROJETOS, STATUS_LABEL, type Projeto } from '@/data/projetos'

export default function Projetos() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">
          Projetos
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-muted">
          O ecossistema Kubex: produtos em operação e as bibliotecas que os sustentam.
          Peças pensadas para se encaixar — o que é infraestrutura vira biblioteca, o que
          é domínio vira produto.
        </p>
      </header>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {PROJETOS.map((p) => (
          <ProjetoCard key={p.slug} projeto={p} />
        ))}
      </div>
    </div>
  )
}

function ProjetoCard({ projeto }: { projeto: Projeto }) {
  return (
    <article
      className={cn(
        'flex flex-col rounded-xl border border-line bg-surface p-5 transition',
        'hover:border-line-strong hover:shadow-sm',
        projeto.destaque && 'ring-1 ring-accent/30',
      )}
    >
      <div className="flex items-center gap-2">
        <h2 className="font-display text-lg font-bold text-ink">{projeto.nome}</h2>
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
            projeto.status === 'ativo' && 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
            projeto.status === 'em-construcao' && 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
            projeto.status === 'biblioteca' && 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
          )}
        >
          {STATUS_LABEL[projeto.status]}
        </span>
      </div>

      <p className="mt-1 text-sm font-medium text-ink-muted">{projeto.tagline}</p>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">{projeto.descricao}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {projeto.stack.map((s) => (
          <span
            key={s}
            className="rounded-md bg-raised px-2 py-1 font-mono text-[11px] text-ink-muted"
          >
            {s}
          </span>
        ))}
      </div>

      {(projeto.repo || projeto.site) && (
        <div className="mt-4 flex gap-3 border-t border-line pt-3 text-xs font-semibold">
          {projeto.repo && (
            <a
              href={projeto.repo}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-accent"
            >
              <GithubIcon size={14} /> Código
            </a>
          )}
          {projeto.site && (
            <a
              href={projeto.site}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-accent"
            >
              <ExternalLink size={14} /> Ver online
            </a>
          )}
        </div>
      )}
    </article>
  )
}
