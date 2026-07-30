import { Mail } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons'
import { Link } from 'react-router-dom'
import { SITE } from '@/data/site'

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-sm font-bold text-ink">{SITE.name}</p>
          <p className="text-xs text-ink-muted">{SITE.role}</p>
        </div>

        <nav className="flex gap-4 text-xs text-ink-muted sm:ml-auto">
          <Link to="/ferramentas" className="hover:text-accent">
            Ferramentas
          </Link>
          <Link to="/projetos" className="hover:text-accent">
            Projetos
          </Link>
          <Link to="/contato" className="hover:text-accent">
            Contato
          </Link>
        </nav>

        <div className="flex gap-2">
          <a
            href={SITE.links.github}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="GitHub"
            className="grid size-9 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-raised hover:text-ink"
          >
            <GithubIcon size={17} />
          </a>
          <a
            href={SITE.links.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="LinkedIn"
            className="grid size-9 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-raised hover:text-ink"
          >
            <LinkedinIcon size={17} />
          </a>
          <a
            href={`mailto:${SITE.email}`}
            aria-label="E-mail"
            className="grid size-9 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-raised hover:text-ink"
          >
            <Mail size={17} />
          </a>
        </div>
      </div>

      <div className="border-t border-line px-4 py-4 text-center text-[11px] text-ink-subtle">
        © {new Date().getFullYear()} {SITE.name}. Ferramentas de uso livre — os dados
        ficam no seu navegador.
      </div>
    </footer>
  )
}
