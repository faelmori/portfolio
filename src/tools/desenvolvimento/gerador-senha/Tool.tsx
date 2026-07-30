import { RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button, Card, CopyButton } from '@/components/ui'
import { cn } from '@/lib/cn'

const CONJUNTOS = {
  minusculas: 'abcdefghijkmnopqrstuvwxyz',
  maiusculas: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
  numeros: '23456789',
  simbolos: '!@#$%&*+-=?',
} as const
// Sem l/I/1/O/0: caracteres ambíguos viram erro na hora de digitar.

type Conjunto = keyof typeof CONJUNTOS

/** Sorteio sem viés de módulo, usando o gerador criptográfico do navegador. */
function sortear(alfabeto: string): string {
  const limite = Math.floor(256 / alfabeto.length) * alfabeto.length
  const buf = new Uint8Array(1)
  let n: number
  do {
    crypto.getRandomValues(buf)
    n = buf[0]
  } while (n >= limite)
  return alfabeto[n % alfabeto.length]
}

export default function GeradorSenha() {
  const [tamanho, setTamanho] = useState(20)
  const [ativos, setAtivos] = useState<Record<Conjunto, boolean>>({
    minusculas: true,
    maiusculas: true,
    numeros: true,
    simbolos: true,
  })
  const [senha, setSenha] = useState('')

  const gerar = useCallback(() => {
    const chaves = (Object.keys(CONJUNTOS) as Conjunto[]).filter((k) => ativos[k])
    if (chaves.length === 0) {
      setSenha('')
      return
    }
    const alfabeto = chaves.map((k) => CONJUNTOS[k]).join('')

    // Garante ao menos um caractere de cada conjunto escolhido.
    const obrigatorios = chaves.map((k) => sortear(CONJUNTOS[k]))
    const resto = Array.from({ length: Math.max(0, tamanho - obrigatorios.length) }, () =>
      sortear(alfabeto),
    )
    const todos = [...obrigatorios, ...resto].slice(0, tamanho)

    // Embaralha (Fisher-Yates) para os obrigatórios não ficarem sempre na frente.
    for (let i = todos.length - 1; i > 0; i--) {
      const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1)
      ;[todos[i], todos[j]] = [todos[j], todos[i]]
    }
    setSenha(todos.join(''))
  }, [tamanho, ativos])

  useEffect(gerar, [gerar])

  // Entropia real: log2(alfabeto) * tamanho.
  const alfabetoTam = (Object.keys(CONJUNTOS) as Conjunto[])
    .filter((k) => ativos[k])
    .reduce((acc, k) => acc + CONJUNTOS[k].length, 0)
  const bits = alfabetoTam > 0 ? Math.floor(Math.log2(alfabetoTam) * tamanho) : 0
  const forca = bits >= 100 ? 'Excelente' : bits >= 72 ? 'Forte' : bits >= 50 ? 'Razoável' : 'Fraca'
  const cor =
    bits >= 100
      ? 'text-emerald-600 dark:text-emerald-400'
      : bits >= 72
        ? 'text-sky-600 dark:text-sky-400'
        : bits >= 50
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-red-600 dark:text-red-400'

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3">
        <p className="min-h-14 break-all rounded-lg border border-line bg-raised p-3 font-mono text-lg text-ink">
          {senha || 'Escolha ao menos um conjunto de caracteres.'}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={gerar}>
            <RefreshCw size={16} />
            Gerar outra
          </Button>
          <CopyButton value={senha} label="Copiar senha" />
          <span className={cn('ml-auto text-xs font-semibold', cor)}>
            {forca} · ~{bits} bits
          </span>
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
              Tamanho
            </span>
            <span className="tabular font-mono text-sm text-ink">{tamanho}</span>
          </div>
          <input
            type="range"
            min={8}
            max={64}
            value={tamanho}
            onChange={(e) => setTamanho(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--accent)]"
            aria-label="Tamanho da senha"
          />
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(CONJUNTOS) as Conjunto[]).map((k) => (
            <label
              key={k}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-ink"
            >
              <input
                type="checkbox"
                checked={ativos[k]}
                onChange={(e) => setAtivos((a) => ({ ...a, [k]: e.target.checked }))}
                className="accent-[var(--accent)]"
              />
              <span className="capitalize">{k}</span>
              <span className="ml-auto font-mono text-xs text-ink-subtle">
                {CONJUNTOS[k].slice(0, 6)}…
              </span>
            </label>
          ))}
        </div>

        <p className="text-xs text-ink-subtle">
          Gerada no seu navegador com <code className="font-mono">crypto.getRandomValues</code>{' '}
          — nada é enviado ou salvo. Caracteres ambíguos (l, I, 1, O, 0) ficam de fora.
        </p>
      </Card>
    </div>
  )
}
