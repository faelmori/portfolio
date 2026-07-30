import { Braces } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'

export const meta: ToolMeta = {
  slug: 'formatador-json',
  name: 'Formatador JSON',
  description: 'Valide, formate e compacte JSON — com erro apontado na linha.',
  category: 'desenvolvimento',
  icon: Braces,
  keywords: ['json', 'validar', 'beautify', 'minify', 'pretty'],
  featured: true,
}
