import { ShieldAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Card, ErrorNote, Field, Textarea } from '@/components/ui'
import type { ToolProps } from '@/tools/types'

interface Partes {
  header: Record<string, unknown>
  payload: Record<string, unknown>
  assinatura: string
}

function b64url(s: string): string {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '='))
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
}

function decodificar(token: string): Partes {
  const p = token.trim().split('.')
  if (p.length !== 3) throw new Error('Um JWT tem três partes separadas por ponto.')
  return {
    header: JSON.parse(b64url(p[0])),
    payload: JSON.parse(b64url(p[1])),
    assinatura: p[2],
  }
}

/** Claims de tempo viram data legível + quanto falta/passou. */
function descreverInstante(seg: number): { data: string; relativo: string; vencido: boolean } {
  const d = new Date(seg * 1000)
  const diff = seg * 1000 - Date.now()
  const abs = Math.abs(diff)
  const min = Math.round(abs / 60000)
  const h = Math.round(abs / 3600000)
  const dias = Math.round(abs / 86400000)
  const qty = abs < 3600000 ? `${min} min` : abs < 86400000 ? `${h}h` : `${dias} dias`
  return {
    data: d.toLocaleString('pt-BR'),
    relativo: diff >= 0 ? `em ${qty}` : `há ${qty}`,
    vencido: diff < 0,
  }
}

const CLAIMS_TEMPO = new Set(['exp', 'iat', 'nbf', 'auth_time', 'updated_at'])

export default function JwtDecoder({ initialValue = '' }: ToolProps) {
  const [token, setToken] = useState(initialValue)

  const { partes, erro } = useMemo(() => {
    if (!token.trim()) return { partes: null, erro: null as string | null }
    try {
      return { partes: decodificar(token), erro: null }
    } catch (e) {
      return { partes: null, erro: e instanceof Error ? e.message : 'Token inválido' }
    }
  }, [token])

  const exp = partes?.payload.exp
  const validade = typeof exp === 'number' ? descreverInstante(exp) : null

  return (
    <div className="flex flex-col gap-4">
      <Field label="Token">
        <Textarea
          value={token}
          onChange={(e) => setToken(e.target.value)}
          rows={4}
          spellCheck={false}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
          className="break-all"
        />
      </Field>

      {erro && <ErrorNote>{erro}</ErrorNote>}

      {validade && (
        <div
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium"
          style={{
            color: validade.vencido ? 'var(--err)' : 'var(--ok)',
            backgroundColor: validade.vencido
              ? 'color-mix(in srgb, var(--err) 12%, transparent)'
              : 'color-mix(in srgb, var(--ok) 12%, transparent)',
          }}
        >
          {validade.vencido ? 'Expirado' : 'Válido'} · {validade.relativo} ({validade.data})
        </div>
      )}

      {partes && (
        <div className="grid gap-3 md:grid-cols-2">
          <Bloco titulo="Header" dados={partes.header} />
          <Bloco titulo="Payload" dados={partes.payload} />
        </div>
      )}

      {partes && (
        <Card className="flex gap-2 text-xs text-ink-muted">
          <ShieldAlert size={16} className="mt-0.5 shrink-0" style={{ color: 'var(--warn)' }} />
          <p>
            Isto <strong className="text-ink">decodifica</strong>, não{' '}
            <strong className="text-ink">verifica</strong>: sem a chave secreta não dá para
            saber se a assinatura confere. Um token decodificado pode ter sido forjado —
            nunca confie no conteúdo sem validar a assinatura no servidor.
          </p>
        </Card>
      )}
    </div>
  )
}

function Bloco({ titulo, dados }: { titulo: string; dados: Record<string, unknown> }) {
  return (
    <Card className="p-0">
      <p className="border-b border-line px-3 py-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
        {titulo}
      </p>
      <dl className="flex flex-col">
        {Object.entries(dados).map(([chave, valor]) => {
          const tempo =
            CLAIMS_TEMPO.has(chave) && typeof valor === 'number'
              ? descreverInstante(valor)
              : null
          return (
            <div key={chave} className="border-b border-line px-3 py-2 last:border-0">
              <dt className="font-mono text-xs text-accent">{chave}</dt>
              <dd className="break-all font-mono text-sm text-ink">
                {typeof valor === 'object' ? JSON.stringify(valor) : String(valor)}
              </dd>
              {tempo && (
                <dd className="text-xs text-ink-subtle">
                  {tempo.data} · {tempo.relativo}
                </dd>
              )}
            </div>
          )
        })}
      </dl>
    </Card>
  )
}
