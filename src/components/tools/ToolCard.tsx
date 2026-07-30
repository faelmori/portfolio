import { Star, Wifi } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { getCategory } from '@/tools/categories'
import type { RegisteredTool } from '@/tools/types'

export function ToolCard({ tool }: { tool: RegisteredTool }) {
  const category = getCategory(tool.category)
  const Icon = tool.icon

  return (
    <Link
      to={`/ferramentas/${tool.slug}`}
      className={cn(
        'group flex flex-col gap-2 rounded-xl border border-line bg-surface p-4',
        'transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-sm',
      )}
    >
      <div className="flex items-start gap-2">
        <span
          aria-hidden
          className={cn('grid size-9 shrink-0 place-items-center rounded-lg', category.tint.bg)}
        >
          <Icon size={17} className={category.tint.fg} />
        </span>
        <span className="ml-auto flex items-center gap-1">
          {tool.online && (
            <span title="Usa dados da internet" className="text-ink-subtle">
              <Wifi size={13} />
            </span>
          )}
          {tool.featured && (
            <span title="Destaque" className="text-accent">
              <Star size={13} fill="currentColor" />
            </span>
          )}
        </span>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-ink group-hover:text-accent">
          {tool.name}
        </h3>
        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
          {tool.description}
        </p>
      </div>
    </Link>
  )
}
