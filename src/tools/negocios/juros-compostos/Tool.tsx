import { useMemo, useState } from 'react'
import { Card, Field, Input, Result, Select } from '@/components/ui'

const brl = (v: number) =>
  Number.isFinite(v) ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—'

export default function JurosCompostos() {
  const [inicial, setInicial] = useState('1000')
  const [aporte, setAporte] = useState('300')
  const [taxa, setTaxa] = useState('0,9')
  const [periodoTaxa, setPeriodoTaxa] = useState<'mes' | 'ano'>('mes')
  const [meses, setMeses] = useState('60')

  const n = (s: string) => parseFloat(s.replace(',', '.')) || 0

  const r = useMemo(() => {
    const P = n(inicial)
    const PMT = n(aporte)
    const m = Math.max(0, Math.round(n(meses)))
    // Taxa anual vira mensal por equivalência composta, não por divisão simples:
    // (1+ia)^(1/12) - 1. Dividir por 12 superestima o rendimento.
    const i = periodoTaxa === 'mes' ? n(taxa) / 100 : (1 + n(taxa) / 100) ** (1 / 12) - 1

    const serie: { mes: number; total: number; investido: number }[] = []
    let saldo = P
    for (let k = 1; k <= m; k++) {
      saldo = saldo * (1 + i) + PMT
      if (k % Math.max(1, Math.floor(m / 6)) === 0 || k === m) {
        serie.push({ mes: k, total: saldo, investido: P + PMT * k })
      }
    }

    const investido = P + PMT * m
    return { final: m === 0 ? P : saldo, investido, juros: (m === 0 ? P : saldo) - investido, serie, i }
  }, [inicial, aporte, taxa, periodoTaxa, meses])

  const pctJuros = r.final > 0 ? (r.juros / r.final) * 100 : 0

  return (
    <div className="flex flex-col gap-4">
      <Card className="grid gap-3 sm:grid-cols-2">
        <Field label="Valor inicial (R$)">
          <Input inputMode="decimal" value={inicial} onChange={(e) => setInicial(e.target.value)} />
        </Field>
        <Field label="Aporte mensal (R$)">
          <Input inputMode="decimal" value={aporte} onChange={(e) => setAporte(e.target.value)} />
        </Field>
        <Field label="Taxa de juros (%)">
          <div className="flex gap-2">
            <Input inputMode="decimal" value={taxa} onChange={(e) => setTaxa(e.target.value)} />
            <Select
              value={periodoTaxa}
              onChange={(e) => setPeriodoTaxa(e.target.value as 'mes' | 'ano')}
              className="w-32"
            >
              <option value="mes">ao mês</option>
              <option value="ano">ao ano</option>
            </Select>
          </div>
        </Field>
        <Field label="Prazo (meses)">
          <Input inputMode="numeric" value={meses} onChange={(e) => setMeses(e.target.value)} />
        </Field>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <Result label="Valor final" value={brl(r.final)} />
        <Result label="Total investido" value={brl(r.investido)} />
        <Result
          label="Só de juros"
          value={brl(r.juros)}
          hint={`${pctJuros.toFixed(1).replace('.', ',')}% do montante`}
        />
      </div>

      {r.serie.length > 0 && (
        <Card className="p-0">
          <p className="border-b border-line px-4 py-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Evolução
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-ink-subtle">
                <th className="px-4 py-2 text-left font-medium">Mês</th>
                <th className="px-4 py-2 text-right font-medium">Investido</th>
                <th className="px-4 py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {r.serie.map((p) => (
                <tr key={p.mes} className="border-t border-line">
                  <td className="tabular px-4 py-1.5 font-mono text-xs text-ink-muted">{p.mes}</td>
                  <td className="tabular px-4 py-1.5 text-right text-ink-muted">
                    {brl(p.investido)}
                  </td>
                  <td className="tabular px-4 py-1.5 text-right font-medium text-ink">
                    {brl(p.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <p className="text-xs text-ink-subtle">
        O aporte entra ao fim de cada mês. Taxa anual é convertida por equivalência
        composta — dividir por 12 superestimaria o rendimento. Não considera imposto de
        renda nem inflação.
      </p>
    </div>
  )
}
