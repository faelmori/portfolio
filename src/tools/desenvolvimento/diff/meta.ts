import { GitCompare } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'
export const meta: ToolMeta = {
  slug: 'diff',
  name: 'Comparar Textos',
  description: 'Veja linha a linha o que mudou entre duas versões.',
  category: 'desenvolvimento',
  icon: GitCompare,
  keywords: ['diferenca', 'comparar', 'merge', 'versao'],
}
