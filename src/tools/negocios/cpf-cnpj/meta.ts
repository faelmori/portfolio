import { BadgeCheck } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'

export const meta: ToolMeta = {
  slug: 'cpf-cnpj',
  name: 'CPF / CNPJ',
  description: 'Valide e formate CPF ou CNPJ — e gere números para teste.',
  category: 'negocios',
  icon: BadgeCheck,
  keywords: ['documento', 'validar', 'digito verificador', 'mascara'],
}
