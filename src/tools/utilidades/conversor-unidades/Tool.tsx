import { ArrowLeftRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, Card, Field, Input, Select } from '@/components/ui'

/**
 * Conversão por fator para uma unidade base de cada grandeza. Temperatura é o
 * caso especial (tem deslocamento, não só escala) e vai por funções próprias.
 */
type Grandeza = keyof typeof GRANDEZAS

const GRANDEZAS = {
  comprimento: {
    label: 'Comprimento',
    base: 'm',
    unidades: {
      mm: { label: 'Milímetro', fator: 0.001 },
      cm: { label: 'Centímetro', fator: 0.01 },
      m: { label: 'Metro', fator: 1 },
      km: { label: 'Quilômetro', fator: 1000 },
      pol: { label: 'Polegada', fator: 0.0254 },
      pe: { label: 'Pé', fator: 0.3048 },
      mi: { label: 'Milha', fator: 1609.344 },
    },
  },
  massa: {
    label: 'Massa',
    base: 'kg',
    unidades: {
      mg: { label: 'Miligrama', fator: 0.000001 },
      g: { label: 'Grama', fator: 0.001 },
      kg: { label: 'Quilograma', fator: 1 },
      t: { label: 'Tonelada', fator: 1000 },
      lb: { label: 'Libra', fator: 0.45359237 },
      oz: { label: 'Onça', fator: 0.028349523 },
    },
  },
  volume: {
    label: 'Volume',
    base: 'L',
    unidades: {
      ml: { label: 'Mililitro', fator: 0.001 },
      l: { label: 'Litro', fator: 1 },
      m3: { label: 'Metro cúbico', fator: 1000 },
      gal: { label: 'Galão (US)', fator: 3.785411784 },
      xic: { label: 'Xícara (240 ml)', fator: 0.24 },
    },
  },
  area: {
    label: 'Área',
    base: 'm²',
    unidades: {
      cm2: { label: 'Centímetro²', fator: 0.0001 },
      m2: { label: 'Metro²', fator: 1 },
      km2: { label: 'Quilômetro²', fator: 1000000 },
      ha: { label: 'Hectare', fator: 10000 },
      alq: { label: 'Alqueire paulista', fator: 24200 },
    },
  },
  tempo: {
    label: 'Tempo',
    base: 's',
    unidades: {
      ms: { label: 'Milissegundo', fator: 0.001 },
      s: { label: 'Segundo', fator: 1 },
      min: { label: 'Minuto', fator: 60 },
      h: { label: 'Hora', fator: 3600 },
      d: { label: 'Dia', fator: 86400 },
    },
  },
  dados: {
    label: 'Dados',
    base: 'MB',
    unidades: {
      kb: { label: 'Kilobyte', fator: 0.001 },
      mb: { label: 'Megabyte', fator: 1 },
      gb: { label: 'Gigabyte', fator: 1000 },
      tb: { label: 'Terabyte', fator: 1000000 },
    },
  },
} as const

const TEMPERATURAS = { c: 'Celsius', f: 'Fahrenheit', k: 'Kelvin' } as const
type TempUnid = keyof typeof TEMPERATURAS

function paraCelsius(v: number, de: TempUnid): number {
  if (de === 'f') return (v - 32) / 1.8
  if (de === 'k') return v - 273.15
  return v
}
function deCelsius(c: number, para: TempUnid): number {
  if (para === 'f') return c * 1.8 + 32
  if (para === 'k') return c + 273.15
  return c
}

/** Corta zeros à direita sem perder precisão útil. */
function formatar(n: number): string {
  if (!Number.isFinite(n)) return '—'
  if (n !== 0 && Math.abs(n) < 0.000001) return n.toExponential(4)
  return Number(n.toPrecision(10)).toLocaleString('pt-BR', { maximumFractionDigits: 8 })
}

export default function ConversorUnidades() {
  const [grandeza, setGrandeza] = useState<Grandeza | 'temperatura'>('comprimento')
  const [valor, setValor] = useState('1')
  const [de, setDe] = useState('m')
  const [para, setPara] = useState('cm')

  const unidades = useMemo(() => {
    if (grandeza === 'temperatura') {
      return Object.entries(TEMPERATURAS).map(([k, label]) => [k, label] as const)
    }
    return Object.entries(GRANDEZAS[grandeza].unidades).map(
      ([k, u]) => [k, u.label] as const,
    )
  }, [grandeza])

  const resultado = useMemo(() => {
    const n = parseFloat(valor.replace(',', '.'))
    if (!Number.isFinite(n)) return '—'

    if (grandeza === 'temperatura') {
      const c = paraCelsius(n, de as TempUnid)
      return formatar(deCelsius(c, para as TempUnid))
    }

    const us = GRANDEZAS[grandeza].unidades as Record<string, { fator: number }>
    const fDe = us[de]?.fator
    const fPara = us[para]?.fator
    if (!fDe || !fPara) return '—'
    return formatar((n * fDe) / fPara)
  }, [valor, de, para, grandeza])

  // Ao trocar de grandeza, as unidades antigas não existem mais.
  function trocarGrandeza(g: Grandeza | 'temperatura') {
    setGrandeza(g)
    const chaves =
      g === 'temperatura' ? Object.keys(TEMPERATURAS) : Object.keys(GRANDEZAS[g].unidades)
    setDe(chaves[0])
    setPara(chaves[1] ?? chaves[0])
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {[...Object.entries(GRANDEZAS).map(([k, g]) => [k, g.label] as const), ['temperatura', 'Temperatura'] as const].map(
          ([k, label]) => (
            <button
              key={k}
              onClick={() => trocarGrandeza(k as Grandeza | 'temperatura')}
              aria-pressed={grandeza === k}
              className={
                grandeza === k
                  ? 'rounded-full border border-accent bg-accent px-3 py-1.5 text-xs font-medium text-accent-ink'
                  : 'rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink'
              }
            >
              {label}
            </button>
          ),
        )}
      </div>

      <Card className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <div className="flex flex-col gap-3">
            <Field label="Valor">
              <Input
                inputMode="decimal"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
              />
            </Field>
            <Field label="De">
              <Select value={de} onChange={(e) => setDe(e.target.value)}>
                {unidades.map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Button
            variant="ghost"
            onClick={() => {
              setDe(para)
              setPara(de)
            }}
            aria-label="Inverter unidades"
            className="mx-auto"
          >
            <ArrowLeftRight size={16} />
          </Button>

          <div className="flex flex-col gap-3">
            <Field label="Resultado">
              <div className="tabular flex h-10 items-center rounded-lg border border-line bg-raised px-3 font-display text-lg font-bold text-ink">
                {resultado}
              </div>
            </Field>
            <Field label="Para">
              <Select value={para} onChange={(e) => setPara(e.target.value)}>
                {unidades.map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>
      </Card>
    </div>
  )
}
