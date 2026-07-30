import { KeyRound } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'

export const meta: ToolMeta = {
  slug: 'gerador-senha',
  name: 'Gerador de Senha',
  description: 'Senhas fortes com o gerador criptográfico do navegador.',
  category: 'desenvolvimento',
  icon: KeyRound,
  keywords: ['password', 'aleatoria', 'segura', 'crypto'],
  featured: true,
}
