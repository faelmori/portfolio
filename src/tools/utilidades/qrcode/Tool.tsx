import { Download } from 'lucide-react'
import QRCodeLib from 'qrcode'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Card, CopyButton, Field, Input, Select } from '@/components/ui'
import type { ToolProps } from '@/tools/types'

type Tipo = 'texto' | 'wifi' | 'contato'

/** Escapa os caracteres reservados do formato WIFI: (\ ; , : ") */
const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1')

export default function GeradorQrCode({ initialValue = '' }: ToolProps) {
  const [tipo, setTipo] = useState<Tipo>('texto')
  const [texto, setTexto] = useState(initialValue)
  const [ssid, setSsid] = useState('')
  const [senha, setSenha] = useState('')
  const [seguranca, setSeguranca] = useState('WPA')
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [email, setEmail] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)

  const conteudo = useMemo(() => {
    if (tipo === 'texto') return texto.trim()
    if (tipo === 'wifi') {
      if (!ssid.trim()) return ''
      return `WIFI:T:${seguranca};S:${esc(ssid)};P:${esc(senha)};;`
    }
    if (!nome.trim()) return ''
    return [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${nome}`,
      telefone && `TEL:${telefone}`,
      email && `EMAIL:${email}`,
      'END:VCARD',
    ]
      .filter(Boolean)
      .join('\n')
  }, [tipo, texto, ssid, senha, seguranca, nome, telefone, email])

  useEffect(() => {
    if (!canvas.current) return
    if (!conteudo) {
      canvas.current.getContext('2d')?.clearRect(0, 0, 400, 400)
      return
    }
    QRCodeLib.toCanvas(canvas.current, conteudo, { width: 256, margin: 1 }, () => {})
  }, [conteudo])

  function baixar() {
    const url = canvas.current?.toDataURL('image/png')
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = `qrcode-${tipo}.png`
    a.click()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {(['texto', 'wifi', 'contato'] as Tipo[]).map((t) => (
          <button
            key={t}
            onClick={() => setTipo(t)}
            aria-pressed={tipo === t}
            className={
              tipo === t
                ? 'rounded-full border border-accent bg-accent px-3.5 py-1.5 text-xs font-medium text-accent-ink'
                : 'rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink'
            }
          >
            {t === 'texto' ? 'Link ou texto' : t === 'wifi' ? 'Wi-Fi' : 'Contato'}
          </button>
        ))}
      </div>

      <Card className="grid gap-3 sm:grid-cols-2">
        {tipo === 'texto' && (
          <Field label="Link ou texto" className="sm:col-span-2">
            <Input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="https://exemplo.com"
            />
          </Field>
        )}

        {tipo === 'wifi' && (
          <>
            <Field label="Nome da rede (SSID)">
              <Input value={ssid} onChange={(e) => setSsid(e.target.value)} />
            </Field>
            <Field label="Senha">
              <Input value={senha} onChange={(e) => setSenha(e.target.value)} />
            </Field>
            <Field label="Segurança">
              <Select value={seguranca} onChange={(e) => setSeguranca(e.target.value)}>
                <option value="WPA">WPA/WPA2/WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Aberta</option>
              </Select>
            </Field>
          </>
        )}

        {tipo === 'contato' && (
          <>
            <Field label="Nome" className="sm:col-span-2">
              <Input value={nome} onChange={(e) => setNome(e.target.value)} />
            </Field>
            <Field label="Telefone">
              <Input value={telefone} onChange={(e) => setTelefone(e.target.value)} />
            </Field>
            <Field label="E-mail">
              <Input value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
          </>
        )}
      </Card>

      <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
        <Card className="flex flex-col items-center gap-3">
          <canvas
            ref={canvas}
            className="rounded-lg bg-white p-2"
            style={{ width: 256, height: 256 }}
            aria-label="QR Code gerado"
          />
          <Button variant="outline" size="sm" onClick={baixar} disabled={!conteudo}>
            <Download size={14} />
            Baixar PNG
          </Button>
        </Card>
        <Card className="flex flex-col gap-2">
          <div className="flex items-center">
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
              Conteúdo codificado
            </span>
            <CopyButton value={conteudo} className="ml-auto" />
          </div>
          <pre className="min-h-32 overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-raised p-3 font-mono text-xs text-ink">
            {conteudo || 'Preencha os campos ao lado.'}
          </pre>
        </Card>
      </div>
    </div>
  )
}
