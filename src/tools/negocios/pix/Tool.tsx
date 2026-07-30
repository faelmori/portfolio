import { Download } from 'lucide-react'
import QRCode from 'qrcode'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Card, CopyButton, ErrorNote, Field, Input } from '@/components/ui'
import { gerarPayloadPix } from '@/lib/pix'

export default function Pix() {
  const [chave, setChave] = useState('')
  const [nome, setNome] = useState('')
  const [cidade, setCidade] = useState('')
  const [valor, setValor] = useState('')
  const [descricao, setDescricao] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)

  const { payload, erro } = useMemo(() => {
    if (!chave.trim()) return { payload: '', erro: null as string | null }
    try {
      return {
        payload: gerarPayloadPix({
          chave,
          nome,
          cidade,
          valor: parseFloat(valor.replace(',', '.')) || 0,
          descricao,
        }),
        erro: null,
      }
    } catch (e) {
      return { payload: '', erro: e instanceof Error ? e.message : 'Dados inválidos' }
    }
  }, [chave, nome, cidade, valor, descricao])

  useEffect(() => {
    if (!canvas.current) return
    if (!payload) {
      canvas.current.getContext('2d')?.clearRect(0, 0, 400, 400)
      return
    }
    QRCode.toCanvas(canvas.current, payload, { width: 256, margin: 1 }, () => {})
  }, [payload])

  function baixar() {
    const url = canvas.current?.toDataURL('image/png')
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = `pix-${(nome || 'cobranca').toLowerCase().replace(/\s+/g, '-')}.png`
    a.click()
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="grid gap-3 sm:grid-cols-2">
        <Field
          label="Chave PIX"
          className="sm:col-span-2"
          hint="CPF/CNPJ, e-mail, telefone (+5511…) ou chave aleatória"
        >
          <Input
            value={chave}
            onChange={(e) => setChave(e.target.value)}
            placeholder="seu@email.com"
            className="font-mono"
          />
        </Field>
        <Field label="Nome do recebedor" hint="máx. 25 caracteres">
          <Input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={25} />
        </Field>
        <Field label="Cidade" hint="máx. 15 caracteres">
          <Input value={cidade} onChange={(e) => setCidade(e.target.value)} maxLength={15} />
        </Field>
        <Field label="Valor (R$)" hint="vazio = o pagador escolhe">
          <Input
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            inputMode="decimal"
            placeholder="0,00"
          />
        </Field>
        <Field label="Descrição (opcional)">
          <Input value={descricao} onChange={(e) => setDescricao(e.target.value)} />
        </Field>
      </Card>

      {erro && <ErrorNote>{erro}</ErrorNote>}

      <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
        <Card className="flex flex-col items-center gap-3">
          <canvas
            ref={canvas}
            className="rounded-lg bg-white p-2"
            style={{ width: 256, height: 256 }}
            aria-label="QR Code do PIX"
          />
          <Button variant="outline" size="sm" onClick={baixar} disabled={!payload}>
            <Download size={14} />
            Baixar PNG
          </Button>
        </Card>

        <Card className="flex flex-col gap-2">
          <div className="flex items-center">
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
              PIX copia e cola
            </span>
            <CopyButton value={payload} className="ml-auto" />
          </div>
          <p className="min-h-32 break-all rounded-lg bg-raised p-3 font-mono text-xs text-ink">
            {payload || 'Informe ao menos a chave PIX.'}
          </p>
        </Card>
      </div>

      <p className="text-xs text-ink-subtle">
        Gerado inteiramente no seu navegador seguindo o padrão BR Code do Banco Central
        (EMV® em TLV, fechado com CRC-16). Sua chave não é enviada a lugar nenhum. Este é
        um QR <strong className="text-ink-muted">estático</strong>: serve para receber
        várias vezes, sem conciliação automática por transação.
      </p>
    </div>
  )
}
