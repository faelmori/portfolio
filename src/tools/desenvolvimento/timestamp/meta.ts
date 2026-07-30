import { Clock } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'

export const meta: ToolMeta = {
  slug: 'timestamp',
  name: 'Timestamp e Data',
  description: 'Converta epoch em data legível e vice-versa, com fuso e tempo relativo.',
  category: 'desenvolvimento',
  icon: Clock,
  keywords: ['unix', 'epoch', 'data', 'hora', 'iso', 'utc'],
}
