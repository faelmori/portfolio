import { Table2 } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'
export const meta: ToolMeta = {
  slug: 'csv-json',
  name: 'CSV para JSON',
  description: 'Converta planilha em JSON, detectando separador e tipos.',
  category: 'desenvolvimento',
  icon: Table2,
  keywords: ['planilha', 'excel', 'converter', 'delimitador', 'tsv'],
}
