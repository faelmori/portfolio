import { useMemo, useState } from 'react'
import { Card, Result, Textarea } from '@/components/ui'

/**
 * ESTIMATIVA, não contagem exata: o tokenizador real varia por modelo e não roda
 * aqui. A heurística usa a razão caracteres/token observada na prática —
 * português gasta mais tokens que inglês por causa dos acentos e da flexão.
 */
const RAZAO = { pt: 3.3, en: 4.0, codigo: 2.9 } as const
type Perfil = keyof typeof RAZAO

const PERFIL_LABEL: Record<Perfil, string> = {
  pt: 'Português',
  en: 'Inglês',
  codigo: 'Código',
}

export default function ContadorTokens() {
  const [texto, setTexto] = useState('')
  const [perfil, setPerfil] = useState<Perfil>('pt')

  const m = useMemo(() => {
    const caracteres = texto.length
    const semEspacos = texto.replace(/\s/g, '').length
    const palavras = texto.trim() ? texto.trim().split(/\s+/).length : 0
    const linhas = texto ? texto.split('\n').length : 0
    const tokens = Math.ceil(caracteres / RAZAO[perfil])
    return { caracteres, semEspacos, palavras, linhas, tokens }
  }, [texto, perfil])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {(Object.keys(RAZAO) as Perfil[]).map((p) => (
          <button
            key={p}
            onClick={() => setPerfil(p)}
            aria-pressed={perfil === p}
            className={
              perfil === p
                ? 'rounded-full border border-accent bg-accent px-3.5 py-1.5 text-xs font-medium text-accent-ink'
                : 'rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink'
            }
          >
            {PERFIL_LABEL[p]}
          </button>
        ))}
      </div>

      <Textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        rows={10}
        placeholder="Cole aqui o prompt ou o texto…"
        aria-label="Texto para contar"
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <Result
          label="Tokens (estimado)"
          value={m.tokens.toLocaleString('pt-BR')}
          hint={`~${RAZAO[perfil]} caracteres por token`}
        />
        <Result label="Palavras" value={m.palavras.toLocaleString('pt-BR')} />
      </div>

      <Card className="grid grid-cols-3 gap-3 text-center">
        {[
          ['Caracteres', m.caracteres],
          ['Sem espaços', m.semEspacos],
          ['Linhas', m.linhas],
        ].map(([label, valor]) => (
          <div key={label as string}>
            <p className="tabular font-display text-lg font-bold text-ink">
              {(valor as number).toLocaleString('pt-BR')}
            </p>
            <p className="text-xs text-ink-muted">{label as string}</p>
          </div>
        ))}
      </Card>

      <p className="text-xs text-ink-subtle">
        Números aproximados. Cada modelo tem seu tokenizador — use como referência de
        ordem de grandeza para caber no contexto e estimar custo.
      </p>
    </div>
  )
}
