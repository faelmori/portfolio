import { ArrowDownUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, Card, CopyButton, ErrorNote, Field, Textarea } from '@/components/ui'
import type { ToolProps } from '@/tools/types'

/**
 * btoa/atob só lidam com latin-1. Passando pelo TextEncoder/Decoder, acentos e
 * emoji sobrevivem à ida e à volta.
 */
function codificar(texto: string): string {
  const bytes = new TextEncoder().encode(texto)
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin)
}

function decodificar(b64: string): string {
  const bin = atob(b64.trim())
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export default function Base64({ initialValue = '' }: ToolProps) {
  const [modo, setModo] = useState<'codificar' | 'decodificar'>('codificar')
  const [entrada, setEntrada] = useState(initialValue)

  // Derivado do estado, não estado próprio: nada de setState durante o render.
  const { saida, erro } = useMemo(() => {
    if (!entrada) return { saida: '', erro: null as string | null }
    try {
      return {
        saida: modo === 'codificar' ? codificar(entrada) : decodificar(entrada),
        erro: null as string | null,
      }
    } catch {
      return { saida: '', erro: 'Conteúdo Base64 inválido — confira se está completo.' }
    }
  }, [entrada, modo])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {(['codificar', 'decodificar'] as const).map((m) => (
          <button
            key={m}
            onClick={() => {
              setModo(m)
              setEntrada(saida || entrada)
            }}
            aria-pressed={modo === m}
            className={
              modo === m
                ? 'rounded-full border border-accent bg-accent px-3.5 py-1.5 text-xs font-medium text-accent-ink'
                : 'rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink'
            }
          >
            {m === 'codificar' ? 'Texto → Base64' : 'Base64 → Texto'}
          </button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={() => {
            setEntrada(saida)
            setModo((m) => (m === 'codificar' ? 'decodificar' : 'codificar'))
          }}
          disabled={!saida}
        >
          <ArrowDownUp size={14} />
          Inverter
        </Button>
      </div>

      <Field label={modo === 'codificar' ? 'Texto' : 'Base64'}>
        <Textarea
          value={entrada}
          onChange={(e) => setEntrada(e.target.value)}
          rows={6}
          spellCheck={false}
          placeholder={modo === 'codificar' ? 'Digite o texto…' : 'Cole o Base64…'}
        />
      </Field>

      {erro && <ErrorNote>{erro}</ErrorNote>}

      <Card className="flex flex-col gap-2">
        <div className="flex items-center">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Resultado
          </span>
          <CopyButton value={saida} className="ml-auto" />
        </div>
        <p className="min-h-24 break-all rounded-lg bg-raised p-3 font-mono text-sm text-ink">
          {saida || '—'}
        </p>
      </Card>
    </div>
  )
}
