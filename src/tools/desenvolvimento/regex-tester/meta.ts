import { Regex } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'

export const meta: ToolMeta = {
  slug: 'regex-tester',
  name: 'Regex Tester',
  description: 'Teste expressões regulares e veja os grupos capturados.',
  category: 'desenvolvimento',
  icon: Regex,
  keywords: ['expressao regular', 'regexp', 'match', 'grupo'],
}
