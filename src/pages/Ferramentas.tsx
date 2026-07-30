import { Columns2, List, Wand2 } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useViewMode, VIEW_MODES, type ViewMode } from '@/hooks/useViewMode'
import { OmniboxView } from '@/components/tools/views/OmniboxView'
import { IndiceView } from '@/components/tools/views/IndiceView'
import { BancadaView } from '@/components/tools/views/BancadaView'

const ICONES: Record<ViewMode, typeof Wand2> = {
  omnibox: Wand2,
  indice: List,
  bancada: Columns2,
}

/**
 * A página é só a casca: o registry é um só e cada visão é uma leitura dele.
 * A preferência fica salva — quem gosta de índice não precisa reescolher.
 */
export default function Ferramentas() {
  const { mode, trocar } = useViewMode()

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* Alternador discreto: canto superior, sem roubar a cena */}
      <div className="mb-6 flex justify-end">
        <div
          role="tablist"
          aria-label="Modo de navegação"
          className="inline-flex rounded-lg border border-line bg-surface p-0.5"
        >
          {VIEW_MODES.map((m) => {
            const Icone = ICONES[m.id]
            const ativo = mode === m.id
            return (
              <button
                key={m.id}
                role="tab"
                aria-selected={ativo}
                title={m.hint}
                onClick={() => trocar(m.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                  ativo
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink-subtle hover:text-ink',
                )}
              >
                <Icone size={13} />
                <span className="hidden sm:inline">{m.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {mode === 'omnibox' && <OmniboxView />}
      {mode === 'indice' && <IndiceView />}
      {mode === 'bancada' && <BancadaView />}
    </div>
  )
}
