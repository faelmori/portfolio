import { AlertCircle, CheckCircle2, Loader2, Mail, Send, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { SITE } from '@/data/site'
import {
  enviar,
  linkMailto,
  validar,
  type ErrosContato,
  type MensagemContato,
} from '@/lib/contact'

const VAZIA: MensagemContato = { nome: '', email: '', assunto: '', mensagem: '' }
const RASCUNHO = 'portfolio:contato-rascunho'

/**
 * Botão flutuante de contato.
 *
 * Abre um painel EM CIMA da página em vez de navegar: quem está no meio de uma
 * ferramenta não perde o que estava fazendo. Some na própria página de contato,
 * onde seria redundante.
 *
 * Três cuidados que fazem diferença na prática:
 *  - o rascunho é salvo enquanto se digita, então uma falha de envio (ou um
 *    toque errado) nunca apaga o texto;
 *  - se o envio falhar, sobra o caminho por cliente de e-mail com tudo pronto;
 *  - teclado funciona: Esc fecha, o foco fica preso no painel e volta ao botão.
 */
export function ContactFab() {
  const { pathname } = useLocation()
  const [aberto, setAberto] = useState(false)
  const [dados, setDados] = useState<MensagemContato>(() => {
    try {
      return { ...VAZIA, ...JSON.parse(localStorage.getItem(RASCUNHO) ?? '{}') }
    } catch {
      return VAZIA
    }
  })
  const [erros, setErros] = useState<ErrosContato>({})
  const [enviando, setEnviando] = useState(false)
  const [status, setStatus] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null)
  const [armadilha, setArmadilha] = useState('') // honeypot

  const painel = useRef<HTMLDivElement>(null)
  const gatilho = useRef<HTMLButtonElement>(null)
  const tituloId = useId()

  // Rascunho persistido a cada tecla.
  useEffect(() => {
    localStorage.setItem(RASCUNHO, JSON.stringify(dados))
  }, [dados])

  // Esc fecha; foco entra no painel ao abrir e volta ao botão ao fechar.
  useEffect(() => {
    if (!aberto) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberto(false)
    }
    document.addEventListener('keydown', onKey)
    painel.current?.querySelector<HTMLInputElement>('input, textarea')?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      gatilho.current?.focus()
    }
  }, [aberto])

  if (pathname === '/contato') return null

  function campo(nome: keyof MensagemContato) {
    return {
      value: dados[nome],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setDados((d) => ({ ...d, [nome]: e.target.value }))
        setErros((x) => ({ ...x, [nome]: undefined }))
        setStatus(null)
      },
    }
  }

  async function submeter(e: React.FormEvent) {
    e.preventDefault()
    if (armadilha) return // bot preencheu o campo escondido

    const achados = validar(dados)
    if (Object.keys(achados).length > 0) {
      setErros(achados)
      return
    }

    setEnviando(true)
    setStatus(null)
    const r = await enviar(dados)
    setEnviando(false)

    if (r.ok) {
      setStatus({
        tipo: 'ok',
        texto:
          r.via === 'mailto'
            ? 'Abri seu cliente de e-mail com a mensagem pronta — é só enviar.'
            : 'Mensagem enviada. Respondo em breve!',
      })
      if (r.via === 'api') {
        setDados(VAZIA)
        localStorage.removeItem(RASCUNHO)
      }
    } else {
      setStatus({ tipo: 'erro', texto: r.erro })
    }
  }

  return (
    <>
      {/* Botão flutuante */}
      <button
        ref={gatilho}
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-haspopup="dialog"
        aria-label={aberto ? 'Fechar contato' : 'Falar comigo'}
        className={cn(
          'fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full',
          'border border-accent bg-accent px-4 py-3 text-sm font-semibold text-accent-ink',
          'shadow-lg transition hover:brightness-110 active:scale-95',
          'motion-safe:duration-200',
        )}
      >
        {aberto ? <X size={18} /> : <Mail size={18} />}
        <span className="hidden sm:inline">{aberto ? 'Fechar' : 'Falar comigo'}</span>
      </button>

      {aberto && (
        <>
          {/* Fundo: clicar fora fecha */}
          <div
            className="fixed inset-0 z-40 bg-black/40"
            onClick={() => setAberto(false)}
            aria-hidden
          />

          <div
            ref={painel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={tituloId}
            className={cn(
              'fixed z-50 flex flex-col overflow-hidden border border-line bg-surface shadow-2xl',
              // Celular: folha que sobe. Desktop: cartão junto ao botão.
              'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl',
              'sm:inset-x-auto sm:bottom-20 sm:right-5 sm:w-96 sm:rounded-2xl',
            )}
          >
            <header className="flex items-center gap-2 border-b border-line px-4 py-3">
              <h2 id={tituloId} className="font-display text-sm font-bold text-ink">
                Falar comigo
              </h2>
              <button
                onClick={() => setAberto(false)}
                aria-label="Fechar"
                className="ml-auto text-ink-subtle transition-colors hover:text-ink"
              >
                <X size={17} />
              </button>
            </header>

            <form onSubmit={submeter} className="flex flex-col gap-3 overflow-y-auto p-4">
              <Campo rotulo="Nome" erro={erros.nome}>
                <input
                  {...campo('nome')}
                  autoComplete="name"
                  className="h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </Campo>

              <Campo rotulo="E-mail" erro={erros.email}>
                <input
                  {...campo('email')}
                  type="email"
                  autoComplete="email"
                  className="h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </Campo>

              <Campo rotulo="Assunto">
                <input
                  {...campo('assunto')}
                  placeholder="Sobre o que é?"
                  className="h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                />
              </Campo>

              <Campo rotulo="Mensagem" erro={erros.mensagem}>
                <textarea
                  {...campo('mensagem')}
                  rows={4}
                  placeholder="Conte o que precisa…"
                  className="w-full resize-y rounded-lg border border-line bg-bg p-3 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                />
              </Campo>

              {/* Armadilha anti-robô: invisível para gente, irresistível para bot. */}
              <input
                type="text"
                value={armadilha}
                onChange={(e) => setArmadilha(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                className="absolute left-[-9999px] h-0 w-0 opacity-0"
              />

              {status && (
                <p
                  className="flex items-start gap-2 rounded-lg px-3 py-2 text-xs"
                  style={{
                    color: status.tipo === 'ok' ? 'var(--ok)' : 'var(--err)',
                    backgroundColor:
                      status.tipo === 'ok'
                        ? 'color-mix(in srgb, var(--ok) 12%, transparent)'
                        : 'color-mix(in srgb, var(--err) 12%, transparent)',
                  }}
                >
                  {status.tipo === 'ok' ? (
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                  ) : (
                    <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  )}
                  <span>
                    {status.texto}
                    {status.tipo === 'erro' && (
                      <>
                        {' '}
                        <a href={linkMailto(dados)} className="font-semibold underline">
                          Enviar pelo meu e-mail
                        </a>{' '}
                        — sua mensagem continua salva aqui.
                      </>
                    )}
                  </span>
                </p>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-accent text-sm font-semibold text-accent-ink transition hover:brightness-110 disabled:opacity-50"
              >
                {enviando ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Send size={16} />
                )}
                {enviando ? 'Enviando…' : 'Enviar'}
              </button>

              <p className="text-center text-[11px] text-ink-subtle">
                Ou escreva direto para{' '}
                <a href={`mailto:${SITE.email}`} className="text-accent hover:underline">
                  {SITE.email}
                </a>
              </p>
            </form>
          </div>
        </>
      )}
    </>
  )
}

function Campo({
  rotulo,
  erro,
  children,
}: {
  rotulo: string
  erro?: string
  children: React.ReactNode
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
        {rotulo}
      </span>
      {children}
      {erro && (
        <span className="text-xs" style={{ color: 'var(--err)' }}>
          {erro}
        </span>
      )}
    </label>
  )
}
