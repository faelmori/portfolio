import { QrCode } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'
export const meta: ToolMeta = {
  slug: 'pix',
  name: 'QR Code PIX',
  description: 'Gere o copia-e-cola e o QR de cobrança a partir da sua chave.',
  category: 'negocios',
  icon: QrCode,
  keywords: ['brcode', 'cobranca', 'pagamento', 'copia e cola', 'estatico'],
  featured: true,
}
