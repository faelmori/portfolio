import { useMemo, useState } from 'react'
import { Card, Field, Textarea } from '@/components/ui'

type Tipo = 'igual' | 'adicionada' | 'removida'
interface Linha {
  tipo: Tipo
  texto: string
  numA?: number
  numB?: number
}

/**
 * Diff por LCS (maior subsequência comum) — o mesmo princípio do diff do git.
 * A matriz é O(n·m); para os tamanhos que se cola aqui, é instantâneo.
 */
function diff(a: string[], b: string[]): Linha[] {
  const n = a.length
  const m = b.length
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))

  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    }
  }

  const saida: Linha[] = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      saida.push({ tipo: 'igual', texto: a[i], numA: i + 1, numB: j + 1 })
      i++
      j++
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      saida.push({ tipo: 'removida', texto: a[i], numA: i + 1 })
      i++
    } else {
      saida.push({ tipo: 'adicionada', texto: b[j], numB: j + 1 })
      j++
    }
  }
  while (i < n) saida.push({ tipo: 'removida', texto: a[i], numA: ++i })
  while (j < m) saida.push({ tipo: 'adicionada', texto: b[j], numB: ++j })
  return saida
}

export default function Diff() {
  const [a, setA] = useState('')
  const [b, setB] = useState('')

  const linhas = useMemo(() => {
    if (!a && !b) return []
    return diff(a.split('\n'), b.split('\n'))
  }, [a, b])

  const add = linhas.filter((l) => l.tipo === 'adicionada').length
  const rem = linhas.filter((l) => l.tipo === 'removida').length

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Original">
          <Textarea value={a} onChange={(e) => setA(e.target.value)} rows={8} spellCheck={false} />
        </Field>
        <Field label="Modificado">
          <Textarea value={b} onChange={(e) => setB(e.target.value)} rows={8} spellCheck={false} />
        </Field>
      </div>

      {linhas.length > 0 && (
        <>
          <p className="font-mono text-xs">
            <span style={{ color: 'var(--ok)' }}>+{add}</span>{' '}
            <span style={{ color: 'var(--err)' }}>−{rem}</span>{' '}
            <span className="text-ink-subtle">
              · {linhas.length - add - rem} linhas sem mudança
            </span>
          </p>

          <Card className="overflow-x-auto p-0">
            <table className="w-full font-mono text-xs">
              <tbody>
                {linhas.map((l, idx) => (
                  <tr
                    key={idx}
                    style={{
                      backgroundColor:
                        l.tipo === 'adicionada'
                          ? 'color-mix(in srgb, var(--ok) 12%, transparent)'
                          : l.tipo === 'removida'
                            ? 'color-mix(in srgb, var(--err) 12%, transparent)'
                            : undefined,
                    }}
                  >
                    <td className="w-10 select-none px-2 py-0.5 text-right text-ink-subtle">
                      {l.numA ?? ''}
                    </td>
                    <td className="w-10 select-none px-2 py-0.5 text-right text-ink-subtle">
                      {l.numB ?? ''}
                    </td>
                    <td className="w-5 select-none py-0.5 text-center">
                      <span
                        style={{
                          color:
                            l.tipo === 'adicionada'
                              ? 'var(--ok)'
                              : l.tipo === 'removida'
                                ? 'var(--err)'
                                : 'var(--ink-subtle)',
                        }}
                      >
                        {l.tipo === 'adicionada' ? '+' : l.tipo === 'removida' ? '−' : ' '}
                      </span>
                    </td>
                    <td className="whitespace-pre-wrap break-all px-2 py-0.5 text-ink">
                      {l.texto || ' '}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  )
}
