import { useMemo, useState } from 'react'
import { Card, Field, Input, Result } from '@/components/ui'

/**
 * Faixas de preço por 1 milhão de tokens (USD). São ORDENS DE GRANDEZA para
 * orçamento, não a tabela de nenhum fornecedor — preço de IA muda direto.
 * Confirme na página do provedor e ajuste os campos.
 */
const FAIXAS = {
  economico: { label: 'Econômico', entrada: 0.5, saida: 2 },
  intermediario: { label: 'Intermediário', entrada: 3, saida: 15 },
  premium: { label: 'Premium', entrada: 5, saida: 25 },
} as const
type Faixa = keyof typeof FAIXAS

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const usd = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'USD' })

export default function CustoIa() {
  const [reqDia, setReqDia] = useState('1000')
  const [tokEntrada, setTokEntrada] = useState('1500')
  const [tokSaida, setTokSaida] = useState('500')
  const [precoEntrada, setPrecoEntrada] = useState('3')
  const [precoSaida, setPrecoSaida] = useState('15')
  const [cambio, setCambio] = useState('5.40')

  function aplicarFaixa(f: Faixa) {
    setPrecoEntrada(String(FAIXAS[f].entrada))
    setPrecoSaida(String(FAIXAS[f].saida))
  }

  const n = (s: string) => Math.max(0, parseFloat(s.replace(',', '.')) || 0)

  const calc = useMemo(() => {
    const porReq =
      (n(tokEntrada) / 1_000_000) * n(precoEntrada) +
      (n(tokSaida) / 1_000_000) * n(precoSaida)
    const dia = porReq * n(reqDia)
    const mes = dia * 30
    return { porReq, dia, mes, mesBrl: mes * n(cambio) }
  }, [reqDia, tokEntrada, tokSaida, precoEntrada, precoSaida, cambio])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(FAIXAS) as Faixa[]).map((f) => (
          <button
            key={f}
            onClick={() => aplicarFaixa(f)}
            className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted transition hover:border-accent hover:text-accent"
          >
            {FAIXAS[f].label}
          </button>
        ))}
      </div>

      <Card className="grid gap-3 sm:grid-cols-2">
        <Field label="Requisições por dia">
          <Input inputMode="numeric" value={reqDia} onChange={(e) => setReqDia(e.target.value)} />
        </Field>
        <Field label="Câmbio (USD → BRL)">
          <Input inputMode="decimal" value={cambio} onChange={(e) => setCambio(e.target.value)} />
        </Field>
        <Field label="Tokens de entrada / requisição">
          <Input inputMode="numeric" value={tokEntrada} onChange={(e) => setTokEntrada(e.target.value)} />
        </Field>
        <Field label="Tokens de saída / requisição">
          <Input inputMode="numeric" value={tokSaida} onChange={(e) => setTokSaida(e.target.value)} />
        </Field>
        <Field label="US$ por 1M tokens de entrada">
          <Input inputMode="decimal" value={precoEntrada} onChange={(e) => setPrecoEntrada(e.target.value)} />
        </Field>
        <Field label="US$ por 1M tokens de saída">
          <Input inputMode="decimal" value={precoSaida} onChange={(e) => setPrecoSaida(e.target.value)} />
        </Field>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <Result label="Por requisição" value={usd(calc.porReq)} hint={brl(calc.porReq * n(cambio))} />
        <Result label="Por dia" value={usd(calc.dia)} hint={brl(calc.dia * n(cambio))} />
        <Result label="Por mês (30d)" value={usd(calc.mes)} hint={brl(calc.mesBrl)} />
      </div>

      <p className="text-xs text-ink-subtle">
        As faixas são ordens de grandeza para orçamento, não a tabela de um fornecedor —
        preço de IA muda com frequência. Confirme os valores vigentes e ajuste os campos.
        Cache de prompt, lotes e descontos por volume podem reduzir bastante o total.
      </p>
    </div>
  )
}
