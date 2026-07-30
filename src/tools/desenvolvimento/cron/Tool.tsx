import { useMemo, useState } from 'react'
import { Card, ErrorNote, Field, Input } from '@/components/ui'
import { descrever, proximasExecucoes } from '@/lib/cron'
import type { ToolProps } from '@/tools/types'

const EXEMPLOS = [
  { cron: '*/15 * * * *', o: 'a cada 15 min' },
  { cron: '0 3 * * *', o: 'toda madrugada' },
  { cron: '0 9 * * 1-5', o: 'dias úteis 9h' },
  { cron: '0 0 1 * *', o: 'todo dia 1º' },
]

export default function Cron({ initialValue = '' }: ToolProps) {
  const [expr, setExpr] = useState(initialValue || '0 9 * * 1-5')

  const { texto, proximas, erro } = useMemo(() => {
    try {
      return {
        texto: descrever(expr),
        proximas: proximasExecucoes(expr, 5),
        erro: null as string | null,
      }
    } catch (e) {
      return {
        texto: '',
        proximas: [],
        erro: e instanceof Error ? e.message : 'Expressão inválida',
      }
    }
  }, [expr])

  return (
    <div className="flex flex-col gap-4">
      <Field label="Expressão cron" hint="minuto hora dia-do-mês mês dia-da-semana">
        <Input
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          spellCheck={false}
          className="font-mono text-lg"
        />
      </Field>

      <div className="flex flex-wrap gap-1.5">
        {EXEMPLOS.map((ex) => (
          <button
            key={ex.cron}
            onClick={() => setExpr(ex.cron)}
            className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-ink-muted transition-colors hover:border-accent hover:text-accent"
            title={ex.o}
          >
            {ex.cron}
          </button>
        ))}
      </div>

      {erro ? (
        <ErrorNote>{erro}</ErrorNote>
      ) : (
        <>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
              Em português
            </p>
            <p className="mt-1 font-display text-lg font-bold text-ink">{texto}</p>
          </Card>

          <Card className="p-0">
            <p className="border-b border-line px-4 py-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
              Próximas execuções
            </p>
            {proximas.length === 0 ? (
              <p className="px-4 py-3 text-sm text-ink-muted">
                Esta expressão nunca acontece — confira se a combinação de dia e mês existe
                no calendário.
              </p>
            ) : (
              proximas.map((d, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 border-b border-line px-4 py-2 last:border-0"
                >
                  <span className="w-5 font-mono text-xs text-ink-subtle">{i + 1}</span>
                  <span className="tabular font-mono text-sm text-ink">
                    {d.toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' })}
                  </span>
                </div>
              ))
            )}
          </Card>
        </>
      )}

      <p className="text-xs text-ink-subtle">
        Quando <strong className="text-ink-muted">dia-do-mês</strong> e{' '}
        <strong className="text-ink-muted">dia-da-semana</strong> estão ambos preenchidos,
        o cron dispara se <em>qualquer um</em> dos dois casar (é OU, não E) — pegadinha
        clássica do padrão.
      </p>
    </div>
  )
}
