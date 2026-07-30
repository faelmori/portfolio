import { useMemo, useState } from 'react'
import { Card, CopyButton, ErrorNote, Field, Textarea } from '@/components/ui'
import type { ToolProps } from '@/tools/types'

/**
 * Parser de CSV que respeita aspas: vírgula dentro de "..." não separa campo, e
 * "" vira aspa literal. Um split(',') ingênuo estraga qualquer planilha real.
 */
function parseLinha(linha: string, sep: string): string[] {
  const campos: string[] = []
  let atual = ''
  let dentroAspas = false

  for (let i = 0; i < linha.length; i++) {
    const c = linha[i]
    if (c === '"') {
      if (dentroAspas && linha[i + 1] === '"') {
        atual += '"'
        i++
      } else {
        dentroAspas = !dentroAspas
      }
    } else if (c === sep && !dentroAspas) {
      campos.push(atual)
      atual = ''
    } else {
      atual += c
    }
  }
  campos.push(atual)
  return campos.map((c) => c.trim())
}

/** Descobre o separador pela primeira linha: o que aparece mais vence. */
function detectarSeparador(texto: string): string {
  const primeira = texto.split('\n')[0] ?? ''
  const candidatos = [',', ';', '\t', '|']
  return candidatos.reduce((melhor, sep) => {
    const n = parseLinha(primeira, sep).length
    return n > parseLinha(primeira, melhor).length ? sep : melhor
  }, ',')
}

/** Converte para o tipo mais provável — número e booleano viram nativos. */
function converter(valor: string, tipar: boolean): unknown {
  if (!tipar || valor === '') return valor === '' ? null : valor
  if (/^-?\d+$/.test(valor)) return parseInt(valor, 10)
  if (/^-?\d+[.,]\d+$/.test(valor)) return parseFloat(valor.replace(',', '.'))
  if (/^(true|false)$/i.test(valor)) return valor.toLowerCase() === 'true'
  return valor
}

export default function CsvJson({ initialValue = '' }: ToolProps) {
  const [csv, setCsv] = useState(initialValue)
  const [tipar, setTipar] = useState(true)

  const { json, erro, info } = useMemo(() => {
    const texto = csv.trim()
    if (!texto) return { json: '', erro: null as string | null, info: '' }

    const linhas = texto.split(/\r?\n/).filter((l) => l.trim())
    if (linhas.length < 2) {
      return {
        json: '',
        erro: 'Preciso de ao menos duas linhas: o cabeçalho e um registro.',
        info: '',
      }
    }

    const sep = detectarSeparador(texto)
    const cabecalho = parseLinha(linhas[0], sep)
    const registros = linhas.slice(1).map((linha) => {
      const campos = parseLinha(linha, sep)
      return Object.fromEntries(
        cabecalho.map((chave, i) => [chave || `coluna_${i + 1}`, converter(campos[i] ?? '', tipar)]),
      )
    })

    const nomeSep = sep === '\t' ? 'tabulação' : `"${sep}"`
    return {
      json: JSON.stringify(registros, null, 2),
      erro: null,
      info: `${registros.length} registros · ${cabecalho.length} colunas · separador ${nomeSep}`,
    }
  }, [csv, tipar])

  return (
    <div className="flex flex-col gap-4">
      <Field label="CSV">
        <Textarea
          value={csv}
          onChange={(e) => setCsv(e.target.value)}
          rows={8}
          spellCheck={false}
          placeholder={'nome,idade,ativo\nRafael,34,true\nMaria,28,false'}
        />
      </Field>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          checked={tipar}
          onChange={(e) => setTipar(e.target.checked)}
          className="accent-[var(--accent)]"
        />
        Converter números e booleanos para tipos nativos
      </label>

      {erro && <ErrorNote>{erro}</ErrorNote>}
      {info && <p className="font-mono text-xs" style={{ color: 'var(--ok)' }}>{info}</p>}

      <Card className="flex flex-col gap-2">
        <div className="flex items-center">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            JSON
          </span>
          <CopyButton value={json} className="ml-auto" />
        </div>
        <pre className="max-h-96 overflow-auto rounded-lg bg-raised p-3 font-mono text-xs text-ink">
          {json || '—'}
        </pre>
      </Card>
    </div>
  )
}
