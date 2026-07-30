import { Binary } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'
export const meta: ToolMeta = {
  slug: 'hash',
  name: 'Hash SHA',
  description: 'Calcule SHA-1, SHA-256 e SHA-512 de um texto.',
  category: 'desenvolvimento',
  icon: Binary,
  keywords: ['sha256', 'checksum', 'digest', 'integridade'],
}
