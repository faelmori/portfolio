import { Loader2, Search } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, CopyButton, ErrorNote, Input } from '@/components/ui'
import type { ToolProps } from '@/tools/types'

interface Endereco {
  cep: string
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  ddd?: string
  erro?: boolean
}

const so = (s: string) => s.replace(/\D/g, '')

export default function BuscadorCep({ initialValue = '' }: ToolProps) {
  const [cep, setCep] = useState(initialValue)
  const [dados, setDados] = useState<Endereco | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(false)

  async function buscar(e?: React.FormEvent) {
    e?.preventDefault()
    const digitos = so(cep)
    if (digitos.length !== 8) {
      setErro('O CEP precisa ter 8 dígitos.')
      setDados(null)
      return
    }

    setCarregando(true)
    setErro(null)
    setDados(null)
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digitos}/json/`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json: Endereco = await res.json()
      if (json.erro) {
        setErro('CEP não encontrado.')
        return
      }
      setDados(json)
    } catch {
      setErro('Não foi possível consultar agora. Verifique a conexão e tente de novo.')
    } finally {
      setCarregando(false)
    }
  }

  const enderecoCompleto = dados
    ? [
        dados.logradouro,
        dados.complemento,
        dados.bairro,
        `${dados.localidade} - ${dados.uf}`,
        dados.cep,
      ]
        .filter(Boolean)
        .join(', ')
    : ''

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={buscar} className="flex gap-2">
        <Input
          value={cep}
          onChange={(e) => {
            const d = so(e.target.value).slice(0, 8)
            setCep(d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d)
          }}
          placeholder="00000-000"
          inputMode="numeric"
          aria-label="CEP"
          className="font-mono"
        />
        <Button type="submit" disabled={carregando}>
          {carregando ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          Buscar
        </Button>
      </form>

      {erro && <ErrorNote>{erro}</ErrorNote>}

      {dados && (
        <Card className="flex flex-col gap-3">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Campo termo="Logradouro" valor={dados.logradouro || '—'} />
            <Campo termo="Bairro" valor={dados.bairro || '—'} />
            <Campo termo="Cidade" valor={dados.localidade} />
            <Campo termo="Estado" valor={dados.uf} />
            {dados.complemento && <Campo termo="Complemento" valor={dados.complemento} />}
            {dados.ddd && <Campo termo="DDD" valor={dados.ddd} />}
          </dl>
          <CopyButton value={enderecoCompleto} label="Copiar endereço" className="self-start" />
        </Card>
      )}

      <p className="text-xs text-ink-subtle">
        Consulta feita no ViaCEP. É a única ferramenta deste site que envia algo para fora
        — apenas o CEP digitado.
      </p>
    </div>
  )
}

function Campo({ termo, valor }: { termo: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
        {termo}
      </dt>
      <dd className="text-sm text-ink">{valor}</dd>
    </div>
  )
}
