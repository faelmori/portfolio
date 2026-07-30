import { useMemo, useState } from 'react'
import { Card, Field, Input, Select } from '@/components/ui'

const brl = (v: number) =>
  Number.isFinite(v) ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—'

interface Resumo {
  primeira: number
  ultima: number
  total: number
  juros: number
}

/** Price: parcela fixa. PMT = PV · i / (1 − (1+i)^−n) */
function price(pv: number, i: number, n: number): Resumo {
  if (n <= 0) return { primeira: 0, ultima: 0, total: 0, juros: 0 }
  const pmt = i === 0 ? pv / n : (pv * i) / (1 - (1 + i) ** -n)
  const total = pmt * n
  return { primeira: pmt, ultima: pmt, total, juros: total - pv }
}

/** SAC: amortização constante, parcela decrescente. */
function sac(pv: number, i: number, n: number): Resumo {
  if (n <= 0) return { primeira: 0, ultima: 0, total: 0, juros: 0 }
  const amort = pv / n
  // Juros totais = amort · i · (n + (n−1) + … + 1) = amort · i · n(n+1)/2
  const juros = amort * i * ((n * (n + 1)) / 2)
  return {
    primeira: amort + pv * i,
    ultima: amort + amort * i,
    total: pv + juros,
    juros,
  }
}

export default function Financiamento() {
  const [valor, setValor] = useState('300000')
  const [taxa, setTaxa] = useState('10')
  const [periodoTaxa, setPeriodoTaxa] = useState<'mes' | 'ano'>('ano')
  const [meses, setMeses] = useState('360')

  const n = (s: string) => parseFloat(s.replace(',', '.')) || 0

  const { p, s } = useMemo(() => {
    const pv = n(valor)
    const nm = Math.max(0, Math.round(n(meses)))
    const i = periodoTaxa === 'mes' ? n(taxa) / 100 : (1 + n(taxa) / 100) ** (1 / 12) - 1
    return { p: price(pv, i, nm), s: sac(pv, i, nm) }
  }, [valor, taxa, periodoTaxa, meses])

  const economia = p.total - s.total

  return (
    <div className="flex flex-col gap-4">
      <Card className="grid gap-3 sm:grid-cols-2">
        <Field label="Valor financiado (R$)">
          <Input inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} />
        </Field>
        <Field label="Prazo (meses)">
          <Input inputMode="numeric" value={meses} onChange={(e) => setMeses(e.target.value)} />
        </Field>
        <Field label="Taxa de juros (%)" className="sm:col-span-2">
          <div className="flex gap-2">
            <Input inputMode="decimal" value={taxa} onChange={(e) => setTaxa(e.target.value)} />
            <Select
              value={periodoTaxa}
              onChange={(e) => setPeriodoTaxa(e.target.value as 'mes' | 'ano')}
              className="w-32"
            >
              <option value="ano">ao ano</option>
              <option value="mes">ao mês</option>
            </Select>
          </div>
        </Field>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Sistema nome="SAC" desc="parcela decrescente" r={s} destaque={s.total < p.total} />
        <Sistema nome="Price" desc="parcela fixa" r={p} destaque={p.total < s.total} />
      </div>

      {Number.isFinite(economia) && economia !== 0 && (
        <Card>
          <p className="text-sm text-ink">
            No <strong>SAC</strong> você paga{' '}
            <strong style={{ color: 'var(--ok)' }}>{brl(Math.abs(economia))}</strong>{' '}
            {economia > 0 ? 'a menos' : 'a mais'} no total — em troca de uma primeira
            parcela {s.primeira > p.primeira ? 'maior' : 'menor'} (
            {brl(s.primeira)} contra {brl(p.primeira)}).
          </p>
        </Card>
      )}

      <p className="text-xs text-ink-subtle">
        Cálculo puro dos dois sistemas de amortização. Não inclui seguros (MIP/DFI), taxa
        de administração nem correção monetária (TR) — que entram no CET do contrato real.
      </p>
    </div>
  )
}

function Sistema({
  nome,
  desc,
  r,
  destaque,
}: {
  nome: string
  desc: string
  r: Resumo
  destaque: boolean
}) {
  return (
    <Card className={destaque ? 'border-accent' : undefined}>
      <div className="flex items-baseline gap-2">
        <h3 className="font-display text-lg font-bold text-ink">{nome}</h3>
        <span className="text-xs text-ink-muted">{desc}</span>
        {destaque && (
          <span className="ml-auto rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold uppercase text-accent">
            menor total
          </span>
        )}
      </div>
      <dl className="mt-3 flex flex-col gap-1.5 text-sm">
        {[
          ['1ª parcela', brl(r.primeira)],
          ['Última parcela', brl(r.ultima)],
          ['Total pago', brl(r.total)],
          ['Juros', brl(r.juros)],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2">
            <dt className="text-ink-muted">{k}</dt>
            <dd className="tabular font-medium text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
