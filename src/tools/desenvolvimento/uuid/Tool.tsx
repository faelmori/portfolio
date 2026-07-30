import { RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button, Card, CopyButton } from '@/components/ui'

/** Fallback para navegadores sem crypto.randomUUID (ainda usa CSPRNG). */
function uuidV4(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40 // versão 4
  b[8] = (b[8] & 0x3f) | 0x80 // variante
  const hex = [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export default function GeradorUuid() {
  const [qtd, setQtd] = useState(5)
  const [maiusculas, setMaiusculas] = useState(false)
  const [lista, setLista] = useState<string[]>([])

  const gerar = useCallback(() => {
    setLista(Array.from({ length: qtd }, uuidV4))
  }, [qtd])

  useEffect(gerar, [gerar])

  const exibidos = maiusculas ? lista.map((u) => u.toUpperCase()) : lista

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Quantidade
          </span>
          <input
            type="number"
            min={1}
            max={100}
            value={qtd}
            onChange={(e) =>
              setQtd(Math.min(100, Math.max(1, Number(e.target.value) || 1)))
            }
            className="h-10 w-24 rounded-lg border border-line bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </label>

        <label className="flex h-10 cursor-pointer items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={maiusculas}
            onChange={(e) => setMaiusculas(e.target.checked)}
            className="accent-[var(--accent)]"
          />
          Maiúsculas
        </label>

        <Button onClick={gerar} className="ml-auto">
          <RefreshCw size={16} />
          Gerar
        </Button>
        <CopyButton value={exibidos.join('\n')} label="Copiar todos" />
      </Card>

      <Card className="p-0">
        {exibidos.map((u, i) => (
          <div
            key={u}
            className="flex items-center gap-2 border-b border-line px-4 py-2.5 last:border-0"
          >
            <span className="w-6 shrink-0 font-mono text-xs text-ink-subtle">{i + 1}</span>
            <code className="min-w-0 flex-1 truncate font-mono text-sm text-ink">{u}</code>
            <CopyButton value={u} label="" className="shrink-0" />
          </div>
        ))}
      </Card>
    </div>
  )
}
