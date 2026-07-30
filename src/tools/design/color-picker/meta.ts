import { Pipette } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'

export const meta: ToolMeta = {
  slug: 'color-picker',
  name: 'Cores e Paletas',
  description: 'Converta HEX, RGB e HSL e gere uma escala a partir de uma cor.',
  category: 'design',
  icon: Pipette,
  keywords: ['cor', 'hex', 'rgb', 'hsl', 'paleta', 'contraste'],
}
