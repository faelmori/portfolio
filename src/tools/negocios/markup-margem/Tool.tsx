import { useMemo, useState } from 'react'
import { Card, Field, Input, Result } from '@/components/ui'

const brl = (v: number) =>
  Number.isFinite(v) ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—'
const pct = (v: number) => (Number.isFinite(v) ? `${v.toFixed(2).replace('.', ',')}%` : '—')

/**
 * A confusão clássica: markup é sobre o CUSTO, margem é sobre a VENDA.
 * Custo 100 com markup de 50% → venda 150, mas a margem é 33,3%.
 */
export default function MarkupMargem() {
  const [custo, setCusto] = useState('100')
  const [modo, setModo] = useState<'markup' | 'margem'>('margem')
  const [taxa, setTaxa] = useState('30')
  const [despesas, setDespesas] = useState('0')

  const n = (s: string) => parseFloat(s.replace(',', '.')) || 0

  const r = useMemo(() => {
    const c = n(custo)
    const t = n(taxa) / 100
    const desp = n(despesas) / 100

    // Despesas variáveis (impostos, comissão) saem do preço de venda.
    let venda: number
    if (modo === 'markup') {
      venda = (c * (1 + t)) / (1 - desp)
    } else {
      const denom = 1 - t - desp
      venda = denom > 0 ? c / denom : NaN
    }

    const custoTotal = c + venda * desp
    const lucro = venda - custoTotal
    return {
      venda,
      lucro,
      margemReal: (lucro / venda) * 100,
      markupReal: (lucro / c) * 100,
    }
  }, [custo, taxa, despesas, modo])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {(['margem', 'markup'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setModo(m)}
            aria-pressed={modo === m}
            className={
              modo === m
                ? 'rounded-full border border-accent bg-accent px-3.5 py-1.5 text-xs font-medium text-accent-ink'
                : 'rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink'
            }
          >
            {m === 'margem' ? 'Quero margem de…' : 'Quero markup de…'}
          </button>
        ))}
      </div>

      <Card className="grid gap-3 sm:grid-cols-3">
        <Field label="Custo do produto (R$)">
          <Input inputMode="decimal" value={custo} onChange={(e) => setCusto(e.target.value)} />
        </Field>
        <Field label={modo === 'margem' ? 'Margem desejada (%)' : 'Markup desejado (%)'}>
          <Input inputMode="decimal" value={taxa} onChange={(e) => setTaxa(e.target.value)} />
        </Field>
        <Field
          label="Despesas variáveis (%)"
          hint="Impostos, comissão, taxa de cartão…"
        >
          <Input inputMode="decimal" value={despesas} onChange={(e) => setDespesas(e.target.value)} />
        </Field>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Result label="Preço de venda" value={brl(r.venda)} />
        <Result label="Lucro por unidade" value={brl(r.lucro)} />
      </div>

      <Card className="grid grid-cols-2 gap-3 text-center">
        <div>
          <p className="tabular font-display text-lg font-bold text-ink">{pct(r.margemReal)}</p>
          <p className="text-xs text-ink-muted">Margem sobre a venda</p>
        </div>
        <div>
          <p className="tabular font-display text-lg font-bold text-ink">{pct(r.markupReal)}</p>
          <p className="text-xs text-ink-muted">Markup sobre o custo</p>
        </div>
      </Card>

      <p className="text-xs text-ink-subtle">
        <strong className="text-ink-muted">Markup</strong> é calculado sobre o custo;{' '}
        <strong className="text-ink-muted">margem</strong>, sobre o preço de venda. Um
        markup de 50% sobre custo de R$ 100 dá venda de R$ 150 — mas a margem é 33,3%, não
        50%. É onde muita precificação se perde.
      </p>
    </div>
  )
}
