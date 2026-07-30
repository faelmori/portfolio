import { CalendarClock } from 'lucide-react'
import type { ToolMeta } from '@/tools/types'
export const meta: ToolMeta = {
  slug: 'cron',
  name: 'Expressão Cron',
  description: 'Traduza um cron para português e veja as próximas execuções.',
  category: 'desenvolvimento',
  icon: CalendarClock,
  keywords: ['crontab', 'agendamento', 'schedule', 'periodicidade'],
}
