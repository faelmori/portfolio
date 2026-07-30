import { MapPin } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'

export const meta: ToolMeta = {
  slug: 'cep',
  name: 'Buscador de CEP',
  description: 'Encontre o endereço completo a partir de um CEP.',
  category: 'utilidades',
  icon: MapPin,
  keywords: ['endereco', 'correios', 'logradouro', 'viacep'],
  online: true,
}
