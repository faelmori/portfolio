import { Fingerprint } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'

export const meta: ToolMeta = {
  slug: 'uuid',
  name: 'Gerador de UUID',
  description: 'Gere UUIDs v4 em lote, prontos para copiar.',
  category: 'desenvolvimento',
  icon: Fingerprint,
  keywords: ['guid', 'identificador', 'v4', 'random'],
}
