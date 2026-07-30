import { useMemo, useState } from 'react'
import { Card, ErrorNote, Field, Input, Textarea } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { ToolProps } from '@/tools/types'

const FLAGS = [
  { f: 'g', label: 'global' },
  { f: 'i', label: 'ignora caixa' },
  { f: 'm', label: 'multilinha' },
  { f: 's', label: 'ponto pega \\n' },
  { f: 'u', label: 'unicode' },
] as const

export default function RegexTester({ initialValue = '' }: ToolProps) {
  const [padrao, setPadrao] = useState(initialValue || '(\\w+)@(\\w+)\\.com')
  const [flags, setFlags] = useState('g')
  const [texto, setTexto] = useState('contato@kubex.com e suporte@exemplo.com')

  const { erro, matches } = useMemo(() => {
    if (!padrao) return { erro: null, matches: [] as RegExpExecArray[] }
    try {
      // 'g' é obrigatório para varrer o texto todo sem laço infinito.
      const re = new RegExp(padrao, flags.includes('g') ? flags : flags + 'g')
      const encontrados: RegExpExecArray[] = []
      let m: RegExpExecArray | null
      let guarda = 0
      while ((m = re.exec(texto)) !== null && guarda++ < 5000) {
        encontrados.push(m)
        if (m.index === re.lastIndex) re.lastIndex++ // padrão vazio não trava
      }
      return { erro: null, matches: encontrados }
    } catch (e) {
      return { erro: e instanceof Error ? e.message : 'Expressão inválida', matches: [] }
    }
  }, [padrao, flags, texto])

  // Destaque: fatia o texto nos limites dos matches.
  const partes = useMemo(() => {
    if (matches.length === 0) return [{ txt: texto, hit: false }]
    const out: { txt: string; hit: boolean }[] = []
    let cursor = 0
    for (const m of matches) {
      if (m.index > cursor) out.push({ txt: texto.slice(cursor, m.index), hit: false })
      out.push({ txt: m[0], hit: true })
      cursor = m.index + m[0].length
    }
    if (cursor < texto.length) out.push({ txt: texto.slice(cursor), hit: false })
    return out
  }, [matches, texto])

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3">
        <Field label="Expressão">
          <div className="flex items-center gap-2">
            <span className="font-mono text-ink-subtle">/</span>
            <Input
              value={padrao}
              onChange={(e) => setPadrao(e.target.value)}
              spellCheck={false}
              className="font-mono"
              aria-label="Expressão regular"
            />
            <span className="font-mono text-ink-subtle">/{flags}</span>
          </div>
        </Field>

        <div className="flex flex-wrap gap-2">
          {FLAGS.map(({ f, label }) => (
            <button
              key={f}
              onClick={() =>
                setFlags((cur) => (cur.includes(f) ? cur.replace(f, '') : cur + f))
              }
              aria-pressed={flags.includes(f)}
              title={label}
              className={cn(
                'rounded-lg border px-2.5 py-1 font-mono text-xs transition',
                flags.includes(f)
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-line text-ink-muted hover:text-ink',
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </Card>

      {erro && <ErrorNote>{erro}</ErrorNote>}

      <Field label="Texto de teste">
        <Textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={5}
          spellCheck={false}
        />
      </Field>

      <Card>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
          {matches.length} {matches.length === 1 ? 'ocorrência' : 'ocorrências'}
        </p>
        <p className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-ink-muted">
          {partes.map((p, i) =>
            p.hit ? (
              <mark key={i} className="rounded bg-accent/25 px-0.5 text-ink">
                {p.txt}
              </mark>
            ) : (
              <span key={i}>{p.txt}</span>
            ),
          )}
        </p>
      </Card>

      {matches.length > 0 && matches[0].length > 1 && (
        <Card className="p-0">
          <p className="border-b border-line px-4 py-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Grupos capturados
          </p>
          <div className="max-h-64 overflow-y-auto">
            {matches.map((m, i) => (
              <div key={i} className="border-b border-line px-4 py-2 text-sm last:border-0">
                <span className="font-mono text-xs text-ink-subtle">#{i + 1}</span>
                <div className="mt-1 flex flex-wrap gap-2">
                  {m.slice(1).map((g, gi) => (
                    <span key={gi} className="rounded bg-raised px-2 py-0.5 font-mono text-xs text-ink">
                      ${gi + 1}: {g ?? '—'}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
