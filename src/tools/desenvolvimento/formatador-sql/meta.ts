import { Database } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'
export const meta: ToolMeta = {
  slug: 'formatador-sql',
  name: 'Formatador SQL',
  description: 'Indente e destaque queries longas para ficarem legíveis.',
  category: 'desenvolvimento',
  icon: Database,
  keywords: ['query', 'select', 'indentar', 'postgres', 'mysql'],
}
