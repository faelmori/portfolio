import { Hash } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'

export const meta: ToolMeta = {
  slug: 'contador-tokens',
  name: 'Contador de Tokens',
  description: 'Estime tokens, caracteres e palavras de um prompt.',
  category: 'ia',
  icon: Hash,
  keywords: ['llm', 'prompt', 'contexto', 'gpt', 'claude'],
}
