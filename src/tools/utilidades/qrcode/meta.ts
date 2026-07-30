import { ScanLine } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'
export const meta: ToolMeta = {
  slug: 'qrcode',
  name: 'Gerador de QR Code',
  description: 'Link, texto, Wi-Fi ou contato — baixe em PNG.',
  category: 'utilidades',
  icon: ScanLine,
  keywords: ['qr', 'wifi', 'vcard', 'link', 'png'],
}
