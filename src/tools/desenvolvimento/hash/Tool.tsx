import { useEffect, useState } from 'react'
import { Card, CopyButton, Field, Textarea } from '@/components/ui'
import type { ToolProps } from '@/tools/types'

const ALGORITMOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const

function hex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default function Hash({ initialValue = '' }: ToolProps) {
  const [texto, setTexto] = useState(initialValue)
  const [hashes, setHashes] = useState<Record<string, string>>({})

  useEffect(() => {
    let cancelado = false
    if (!texto) {
      setHashes({})
      return
    }
    const bytes = new TextEncoder().encode(texto)

    Promise.all(
      ALGORITMOS.map(async (alg) => [alg, hex(await crypto.subtle.digest(alg, bytes))] as const),
    ).then((pares) => {
      if (!cancelado) setHashes(Object.fromEntries(pares))
    })

    return () => {
      cancelado = true
    }
  }, [texto])

  return (
    <div className="flex flex-col gap-4">
      <Field label="Texto">
        <Textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={5}
          spellCheck={false}
          placeholder="Digite ou cole o texto…"
        />
      </Field>

      <Card className="p-0">
        {ALGORITMOS.map((alg) => (
          <div key={alg} className="flex items-center gap-2 border-b border-line px-4 py-2.5 last:border-0">
            <span className="w-20 shrink-0 font-mono text-xs font-semibold text-accent">
              {alg}
            </span>
            <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink">
              {hashes[alg] || '—'}
            </code>
            <CopyButton value={hashes[alg] ?? ''} label="" className="shrink-0" />
          </div>
        ))}
      </Card>

      <p className="text-xs text-ink-subtle">
        Calculado com a Web Crypto do navegador. Hash serve para{' '}
        <strong className="text-ink-muted">integridade</strong>, não para guardar senha —
        para senha use um algoritmo com custo e sal (bcrypt, argon2). SHA-1 está aqui por
        compatibilidade, mas não deve ser usado onde colisão importa.
      </p>
    </div>
  )
}
