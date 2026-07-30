import {
  Wrench,
  Sparkles,
  Briefcase,
  Code2,
  Megaphone,
  Palette,
  type LucideIcon,
} from 'lucide-react'
import type { CategoryId } from './types'

export interface Category {
  id: CategoryId
  label: string
  icon: LucideIcon
  /**
   * Matiz da categoria. Serve para SCANEAR — o olho agrupa por cor antes de ler
   * o texto. Usado só em tints pequenos (ícone/selo), nunca como cor de marca:
   * o accent do site continua sendo um só.
   */
  tint: {
    fg: string
    bg: string
  }
}

export const CATEGORIES: Category[] = [
  {
    id: 'utilidades',
    label: 'Utilidades',
    icon: Wrench,
    tint: { fg: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/10' },
  },
  {
    id: 'ia',
    label: 'IA',
    icon: Sparkles,
    tint: { fg: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-500/10' },
  },
  {
    id: 'negocios',
    label: 'Negócios',
    icon: Briefcase,
    tint: { fg: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10' },
  },
  {
    id: 'desenvolvimento',
    label: 'Desenvolvimento',
    icon: Code2,
    tint: { fg: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-500/10' },
  },
  {
    id: 'marketing',
    label: 'Marketing',
    icon: Megaphone,
    tint: { fg: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-500/10' },
  },
  {
    id: 'design',
    label: 'Design',
    icon: Palette,
    tint: { fg: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-500/10' },
  },
]

const BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]))

export function getCategory(id: CategoryId): Category {
  const found = BY_ID.get(id)
  if (!found) throw new Error(`Categoria desconhecida: ${id}`)
  return found
}
