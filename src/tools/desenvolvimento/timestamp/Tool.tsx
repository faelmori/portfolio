import { ArrowLeftRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, Card, CopyButton, Field, Input } from '@/components/ui'
import type { ToolProps } from '@/tools/types'

/** Aceita epoch em segundos ou milissegundos e descobre qual é pela grandeza. */
function parseEpoch(s: string): Date | null {
  const n = Number(s.trim())
  if (!Number.isFinite(n) || n <= 0) return null
  const ms = String(Math.trunc(n)).length >= 13 ? n : n * 1000
  const d = new Date(ms)
  return Number.isNaN(d.getTime()) ? null : d
}

function relativo(d: Date): string {
  const diff = d.getTime() - Date.now()
  const abs = Math.abs(diff)
  const un: [number, Intl.RelativeTimeFormatUnit][] = [
    [86400000 * 365, 'year'],
    [86400000 * 30, 'month'],
    [86400000, 'day'],
    [3600000, 'hour'],
    [60000, 'minute'],
    [1000, 'second'],
  ]
  const fmt = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })
  for (const [ms, unidade] of un) {
    if (abs >= ms) return fmt.format(Math.round(diff / ms), unidade)
  }
  return 'agora'
}

export default function Timestamp({ initialValue = '' }: ToolProps) {
  const [epoch, setEpoch] = useState(initialValue || String(Math.floor(Date.now() / 1000)))
  const [dataLocal, setDataLocal] = useState('')

  const data = useMemo(() => parseEpoch(epoch), [epoch])

  // Converte no sentido inverso: campo de data → epoch.
  function aplicarData(valor: string) {
    setDataLocal(valor)
    const d = new Date(valor)
    if (!Number.isNaN(d.getTime())) setEpoch(String(Math.floor(d.getTime() / 1000)))
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <Field label="Epoch (segundos ou ms)">
          <Input
            value={epoch}
            onChange={(e) => setEpoch(e.target.value)}
            inputMode="numeric"
            className="font-mono"
          />
        </Field>
        <Button
          variant="ghost"
          onClick={() => setEpoch(String(Math.floor(Date.now() / 1000)))}
          className="mx-auto"
          title="Usar agora"
        >
          <ArrowLeftRight size={16} />
        </Button>
        <Field label="Data local">
          <Input
            type="datetime-local"
            value={dataLocal}
            onChange={(e) => aplicarData(e.target.value)}
          />
        </Field>
      </Card>

      {data && (
        <Card className="flex flex-col gap-2 p-0">
          {[
            ['Local (pt-BR)', data.toLocaleString('pt-BR')],
            ['ISO 8601 / UTC', data.toISOString()],
            ['Epoch (s)', String(Math.floor(data.getTime() / 1000))],
            ['Epoch (ms)', String(data.getTime())],
            ['Relativo', relativo(data)],
          ].map(([rotulo, valor]) => (
            <div
              key={rotulo}
              className="flex items-center gap-2 border-b border-line px-4 py-2.5 last:border-0"
            >
              <span className="w-32 shrink-0 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                {rotulo}
              </span>
              <code className="tabular min-w-0 flex-1 truncate font-mono text-sm text-ink">
                {valor}
              </code>
              <CopyButton value={valor} label="" className="shrink-0" />
            </div>
          ))}
        </Card>
      )}

      {!data && epoch.trim() && (
        <p className="text-sm" style={{ color: 'var(--err)' }}>
          Não consegui interpretar como epoch. Use segundos (10 dígitos) ou milissegundos (13).
        </p>
      )}
    </div>
  )
}
