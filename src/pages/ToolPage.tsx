import { Loader2 } from 'lucide-react'
import { lazy, Suspense, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { ToolShell } from '@/components/tools/ToolShell'
import { getTool } from '@/tools/registry'
import NotFound from './NotFound'

export default function ToolPage() {
  const { slug = '' } = useParams()
  const tool = getTool(slug)

  // O componente da ferramenta é um chunk próprio, baixado só agora.
  const Component = useMemo(() => (tool ? lazy(tool.load) : null), [tool])

  if (!tool || !Component) return <NotFound />

  return (
    <ToolShell tool={tool}>
      <Suspense
        fallback={
          <div className="flex justify-center py-16 text-ink-subtle">
            <Loader2 size={22} className="animate-spin" />
          </div>
        }
      >
        <Component />
      </Suspense>
    </ToolShell>
  )
}
