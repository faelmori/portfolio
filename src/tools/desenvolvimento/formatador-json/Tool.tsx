import { Minimize2, Wand2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, CopyButton, ErrorNote, Textarea } from '@/components/ui'
import type { ToolProps } from '@/tools/types'

/** Converte a posição do erro do JSON.parse em linha/coluna legíveis. */
function localizar(texto: string, erro: unknown): string {
  const msg = erro instanceof Error ? erro.message : String(erro)
  const m = /position (\d+)/.exec(msg)
  if (!m) return msg
  const pos = Number(m[1])
  const antes = texto.slice(0, pos)
  const linha = antes.split('\n').length
  const coluna = pos - antes.lastIndexOf('\n')
  return `${msg.replace(/ in JSON at position \d+.*/, '')} — linha ${linha}, coluna ${coluna}`
}

export default function FormatadorJson({ initialValue = '' }: ToolProps) {
  const [texto, setTexto] = useState(initialValue)
  const [erro, setErro] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  function processar(compacto: boolean) {
    if (!texto.trim()) return
    try {
      const dados = JSON.parse(texto)
      const saida = compacto ? JSON.stringify(dados) : JSON.stringify(dados, null, 2)
      setTexto(saida)
      setErro(null)
      setInfo(
        `${compacto ? 'Compactado' : 'Formatado'} · ${saida.length.toLocaleString('pt-BR')} caracteres`,
      )
    } catch (e) {
      setErro(localizar(texto, e))
      setInfo(null)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => processar(false)} disabled={!texto.trim()}>
          <Wand2 size={16} />
          Formatar
        </Button>
        <Button variant="outline" onClick={() => processar(true)} disabled={!texto.trim()}>
          <Minimize2 size={16} />
          Compactar
        </Button>
        <CopyButton value={texto} label="Copiar" />
        <Button
          variant="ghost"
          onClick={() => {
            setTexto('')
            setErro(null)
            setInfo(null)
          }}
        >
          Limpar
        </Button>
      </div>

      {erro && <ErrorNote>{erro}</ErrorNote>}
      {info && !erro && <p className="text-xs text-emerald-600 dark:text-emerald-400">{info}</p>}

      <Card className="p-0">
        <Textarea
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value)
            setErro(null)
            setInfo(null)
          }}
          rows={18}
          spellCheck={false}
          placeholder={'Cole seu JSON aqui…\n\n{ "exemplo": true }'}
          className="resize-y border-0 bg-transparent"
          aria-label="Conteúdo JSON"
        />
      </Card>
    </div>
  )
}
