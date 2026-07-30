import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { getCategory } from '@/tools/categories'
import type { RegisteredTool } from '@/tools/types'

/**
 * Moldura comum de toda ferramenta: volta, ícone/categoria, título e descrição.
 * Cada Tool.tsx cuida só do próprio miolo — a casca é consistente no site todo.
 */
export function ToolShell({
  tool,
  children,
}: {
  tool: RegisteredTool
  children: ReactNode
}) {
  const category = getCategory(tool.category)
  const Icon = tool.icon

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        to="/ferramentas"
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-accent"
      >
        <ArrowLeft size={15} />
        Ferramentas
      </Link>

      <header className="mt-4 flex items-start gap-3">
        <span
          aria-hidden
          className={cn('grid size-12 shrink-0 place-items-center rounded-xl', category.tint.bg)}
        >
          <Icon size={22} className={category.tint.fg} />
        </span>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">
              {tool.name}
            </h1>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                category.tint.bg,
                category.tint.fg,
              )}
            >
              {category.label}
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-muted">{tool.description}</p>
        </div>
      </header>

      <div className="mt-8">{children}</div>
    </div>
  )
}
