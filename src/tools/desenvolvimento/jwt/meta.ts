import { KeySquare } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'

export const meta: ToolMeta = {
  slug: 'jwt',
  name: 'Decodificador JWT',
  description: 'Leia header, payload e expiração de um token — sem enviá-lo a lugar nenhum.',
  category: 'desenvolvimento',
  icon: KeySquare,
  keywords: ['token', 'jsonwebtoken', 'bearer', 'claims', 'exp'],
  featured: true,
}
