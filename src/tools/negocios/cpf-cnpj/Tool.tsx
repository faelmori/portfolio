import { CheckCircle2, Dices, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, Card, CopyButton, Input } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { ToolProps } from '@/tools/types'

const so = (s: string) => s.replace(/\D/g, '')

/** Dígito verificador pelo módulo 11 — mesma mecânica para CPF e CNPJ. */
function dv(base: number[], pesos: number[]): number {
  const soma = base.reduce((acc, n, i) => acc + n * pesos[i], 0)
  const resto = soma % 11
  return resto < 2 ? 0 : 11 - resto
}

function validarCpf(v: string): boolean {
  const d = so(v)
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false
  const nums = d.split('').map(Number)
  const d1 = dv(nums.slice(0, 9), [10, 9, 8, 7, 6, 5, 4, 3, 2])
  const d2 = dv(nums.slice(0, 10), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2])
  return d1 === nums[9] && d2 === nums[10]
}

function validarCnpj(v: string): boolean {
  const d = so(v)
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false
  const nums = d.split('').map(Number)
  const p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
  const p2 = [6, ...p1]
  return dv(nums.slice(0, 12), p1) === nums[12] && dv(nums.slice(0, 13), p2) === nums[13]
}

function formatar(v: string): string {
  const d = so(v)
  if (d.length <= 11) {
    return d
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
  }
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2')
}

const rnd = (max: number) => crypto.getRandomValues(new Uint32Array(1))[0] % max

function gerarCpf(): string {
  const base = Array.from({ length: 9 }, () => rnd(10))
  const d1 = dv(base, [10, 9, 8, 7, 6, 5, 4, 3, 2])
  const d2 = dv([...base, d1], [11, 10, 9, 8, 7, 6, 5, 4, 3, 2])
  return formatar([...base, d1, d2].join(''))
}

function gerarCnpj(): string {
  const base = [...Array.from({ length: 8 }, () => rnd(10)), 0, 0, 0, 1]
  const p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
  const d1 = dv(base, p1)
  const d2 = dv([...base, d1], [6, ...p1])
  return formatar([...base, d1, d2].join(''))
}

export default function CpfCnpj({ initialValue = '' }: ToolProps) {
  const [valor, setValor] = useState(formatar(initialValue))

  const status = useMemo(() => {
    const d = so(valor)
    if (d.length === 0) return null
    if (d.length === 11) return { tipo: 'CPF', valido: validarCpf(d) }
    if (d.length === 14) return { tipo: 'CNPJ', valido: validarCnpj(d) }
    return { tipo: d.length < 11 ? 'CPF' : 'CNPJ', valido: false, incompleto: true }
  }, [valor])

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3">
        <Input
          value={valor}
          onChange={(e) => setValor(formatar(e.target.value.slice(0, 18)))}
          placeholder="Digite um CPF ou CNPJ"
          inputMode="numeric"
          aria-label="CPF ou CNPJ"
          className="font-mono text-lg"
        />

        {status && (
          <div
            className={cn(
              'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium',
              status.valido
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'bg-red-500/10 text-red-700 dark:text-red-400',
            )}
          >
            {status.valido ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            {status.incompleto
              ? `${status.tipo} incompleto`
              : `${status.tipo} ${status.valido ? 'válido' : 'inválido'}`}
          </div>
        )}

        {status?.valido && (
          <CopyButton value={valor} label="Copiar formatado" className="self-start" />
        )}
      </Card>

      <Card className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
          Gerar para teste
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setValor(gerarCpf())}>
            <Dices size={16} />
            CPF
          </Button>
          <Button variant="outline" onClick={() => setValor(gerarCnpj())}>
            <Dices size={16} />
            CNPJ
          </Button>
        </div>
        <p className="text-xs text-ink-subtle">
          Números com dígito verificador correto, para popular ambiente de desenvolvimento
          e testar formulários. Não correspondem a pessoas ou empresas reais — e a
          validação aqui é só do cálculo, não consulta a Receita.
        </p>
      </Card>
    </div>
  )
}
