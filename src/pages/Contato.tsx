import { Mail } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons'
import { SITE } from '@/data/site'

const CANAIS = [
  {
    icon: Mail,
    label: 'E-mail',
    value: SITE.email,
    href: `mailto:${SITE.email}`,
  },
  {
    icon: LinkedinIcon,
    label: 'LinkedIn',
    value: 'Rafael Mori',
    href: SITE.links.linkedin,
  },
  {
    icon: GithubIcon,
    label: 'GitHub',
    value: 'kubex-ecosystem',
    href: SITE.links.github,
  },
]

export default function Contato() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">
        Contato
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Para projetos, parcerias ou uma conversa técnica — o caminho mais rápido é o
        e-mail.
      </p>

      <div className="mt-8 flex flex-col gap-3">
        {CANAIS.map(({ icon: Icon, label, value, href }) => (
          <a
            key={label}
            href={href}
            target={href.startsWith('mailto:') ? undefined : '_blank'}
            rel="noreferrer noopener"
            className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4 transition hover:border-accent"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-raised text-ink-muted">
              <Icon size={18} />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                {label}
              </span>
              <span className="block truncate text-sm text-ink">{value}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  )
}
