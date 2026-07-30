import { Ruler } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'

export const meta: ToolMeta = {
  slug: 'conversor-unidades',
  name: 'Conversor de Unidades',
  description: 'Comprimento, massa, volume, área, temperatura e tempo.',
  category: 'utilidades',
  icon: Ruler,
  keywords: ['metro', 'quilo', 'litro', 'celsius', 'fahrenheit', 'polegada', 'milha'],
  featured: true,
}
