import { Check, Copy } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { useCopy } from '@/hooks/useCopy'

/* ── Superfícies ─────────────────────────────────────────────────────────── */

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'rounded-xl border border-line bg-surface p-4 transition-colors',
        className,
      )}
      {...props}
    />
  )
}

/* ── Controles ───────────────────────────────────────────────────────────── */

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'ghost' | 'outline'
  size?: 'sm' | 'md'
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition',
        'disabled:pointer-events-none disabled:opacity-40',
        size === 'sm' ? 'h-8 px-3 text-xs' : 'h-10 px-4 text-sm',
        variant === 'primary' &&
          'bg-accent text-accent-ink hover:brightness-110 active:brightness-95',
        variant === 'outline' &&
          'border border-line-strong text-ink hover:border-accent hover:text-accent',
        variant === 'ghost' && 'text-ink-muted hover:bg-raised hover:text-ink',
        className,
      )}
      {...props}
    />
  )
}

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink',
        'placeholder:text-ink-subtle focus:border-accent focus:outline-none',
        className,
      )}
      {...props}
    />
  )
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'w-full rounded-lg border border-line bg-surface p-3 font-mono text-sm text-ink',
        'placeholder:text-ink-subtle focus:border-accent focus:outline-none',
        className,
      )}
      {...props}
    />
  )
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink',
        'focus:border-accent focus:outline-none',
        className,
      )}
      {...props}
    />
  )
}

/** Campo com rótulo — mantém o espaçamento consistente entre as ferramentas. */
export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string
  hint?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <label className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
        {label}
      </span>
      {children}
      {hint && <span className="text-xs text-ink-muted">{hint}</span>}
    </label>
  )
}

/* ── Feedback ────────────────────────────────────────────────────────────── */

export function CopyButton({
  value,
  label = 'Copiar',
  className,
}: {
  value: string
  label?: string
  className?: string
}) {
  const { copied, copy } = useCopy()
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => copy(value)}
      disabled={!value}
      className={className}
      aria-label={label}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? 'Copiado' : label}
    </Button>
  )
}

/** Resultado destacado de uma calculadora/conversor. */
export function Result({
  label,
  value,
  hint,
  className,
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('rounded-lg border border-line bg-raised px-4 py-3', className)}>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
        {label}
      </p>
      <p className="tabular mt-1 font-display text-2xl font-bold text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-ink-muted">{hint}</p>}
    </div>
  )
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
      {children}
    </p>
  )
}

export function EmptyState({
  icon,
  title,
  hint,
}: {
  icon?: ReactNode
  title: string
  hint?: string
}) {
  return (
    <div className="flex flex-col items-center gap-2 py-16 text-center">
      {icon && <span className="text-ink-subtle">{icon}</span>}
      <p className="font-display font-semibold text-ink">{title}</p>
      {hint && <p className="max-w-sm text-sm text-ink-muted">{hint}</p>}
    </div>
  )
}
