import { useMemo, useState } from 'react'
import { Card, Field, Input, Result } from '@/components/ui'
import { cn } from '@/lib/cn'

const brl = (v: number) =>
  Number.isFinite(v) ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—'

export default function LtvCac() {
  const [ticket, setTicket] = useState('200')
  const [frequencia, setFrequencia] = useState('1')
  const [margem, setMargem] = useState('60')
  const [churn, setChurn] = useState('5')
  const [investimento, setInvestimento] = useState('10000')
  const [novosClientes, setNovosClientes] = useState('50')

  const n = (s: string) => parseFloat(s.replace(',', '.')) || 0

  const r = useMemo(() => {
    const receitaMes = n(ticket) * n(frequencia)
    const lucroMes = receitaMes * (n(margem) / 100)
    const churnMes = n(churn) / 100

    // Tempo de vida = 1/churn (meses). Sem churn, o LTV não converge.
    const meses = churnMes > 0 ? 1 / churnMes : Infinity
    const ltv = lucroMes * meses
    const cac = n(novosClientes) > 0 ? n(investimento) / n(novosClientes) : NaN
    const razao = cac > 0 ? ltv / cac : NaN
    const payback = lucroMes > 0 ? cac / lucroMes : NaN

    return { receitaMes, lucroMes, meses, ltv, cac, razao, payback }
  }, [ticket, frequencia, margem, churn, investimento, novosClientes])

  const saude =
    r.razao >= 3
      ? { txt: 'Saudável', cls: 'text-emerald-600 dark:text-emerald-400' }
      : r.razao >= 1
        ? { txt: 'Apertado', cls: 'text-amber-600 dark:text-amber-400' }
        : { txt: 'No prejuízo', cls: 'text-red-600 dark:text-red-400' }

  return (
    <div className="flex flex-col gap-4">
      <Card className="grid gap-3 sm:grid-cols-3">
        <Field label="Ticket médio (R$)">
          <Input inputMode="decimal" value={ticket} onChange={(e) => setTicket(e.target.value)} />
        </Field>
        <Field label="Compras por mês" hint="1 para assinatura mensal">
          <Input inputMode="decimal" value={frequencia} onChange={(e) => setFrequencia(e.target.value)} />
        </Field>
        <Field label="Margem bruta (%)">
          <Input inputMode="decimal" value={margem} onChange={(e) => setMargem(e.target.value)} />
        </Field>
        <Field label="Churn mensal (%)" hint="Quantos % cancelam por mês">
          <Input inputMode="decimal" value={churn} onChange={(e) => setChurn(e.target.value)} />
        </Field>
        <Field label="Investimento em aquisição (R$/mês)">
          <Input inputMode="decimal" value={investimento} onChange={(e) => setInvestimento(e.target.value)} />
        </Field>
        <Field label="Novos clientes por mês">
          <Input inputMode="decimal" value={novosClientes} onChange={(e) => setNovosClientes(e.target.value)} />
        </Field>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Result
          label="LTV"
          value={brl(r.ltv)}
          hint={
            Number.isFinite(r.meses)
              ? `${r.meses.toFixed(1)} meses de vida média`
              : 'Sem churn, não converge'
          }
        />
        <Result label="CAC" value={brl(r.cac)} hint="Custo por cliente conquistado" />
      </div>

      <Card className="flex flex-wrap items-center gap-6">
        <div>
          <p className={cn('tabular font-display text-2xl font-bold', saude.cls)}>
            {Number.isFinite(r.razao) ? `${r.razao.toFixed(1)}×` : '—'}
          </p>
          <p className="text-xs text-ink-muted">LTV / CAC · {saude.txt}</p>
        </div>
        <div>
          <p className="tabular font-display text-2xl font-bold text-ink">
            {Number.isFinite(r.payback) ? `${r.payback.toFixed(1)}` : '—'}
          </p>
          <p className="text-xs text-ink-muted">meses de payback</p>
        </div>
        <div>
          <p className="tabular font-display text-2xl font-bold text-ink">{brl(r.lucroMes)}</p>
          <p className="text-xs text-ink-muted">lucro bruto / mês por cliente</p>
        </div>
      </Card>

      <p className="text-xs text-ink-subtle">
        A referência de mercado é <strong className="text-ink-muted">LTV/CAC ≥ 3×</strong> com
        payback abaixo de 12 meses. Abaixo de 1× cada novo cliente custa mais do que
        devolve. O LTV aqui usa lucro bruto (não receita) — é o número que paga a conta.
      </p>
    </div>
  )
}
