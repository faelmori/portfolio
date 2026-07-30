import { Loader2 } from 'lucide-react'
import { lazy, Suspense, useMemo } from 'react'
import { getTool } from '@/tools/registry'

/**
 * Renderiza uma ferramenta NO LUGAR (sem navegar), já com o valor detectado.
 * É o que permite a omnibox e a bancada reaproveitarem os mesmos componentes
 * que a página dedicada usa — uma implementação, três apresentações.
 */
export function InlineTool({ slug, initialValue }: { slug: string; initialValue?: string }) {
  const tool = getTool(slug)
  // A key força remontagem quando o valor detectado muda: a ferramenta lê
  // initialValue só no estado inicial, então sem isso ela ficaria congelada.
  const Component = useMemo(() => (tool ? lazy(tool.load) : null), [tool])

  if (!tool || !Component) {
    return (
      <p className="px-4 py-6 text-sm text-ink-muted">
        Ferramenta <code className="font-mono">{slug}</code> não encontrada.
      </p>
    )
  }

  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-10 text-ink-subtle">
          <Loader2 size={20} className="animate-spin" />
        </div>
      }
    >
      <Component key={initialValue} initialValue={initialValue} />
    </Suspense>
  )
}
