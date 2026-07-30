import { ArrowRight, CornerDownLeft, Sparkles } from 'lucide-react'
import { useDeferredValue, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { detectar } from '@/lib/detect'
import { InlineTool } from '@/components/tools/InlineTool'
import { CompactIndex } from './CompactIndex'
import { getTool } from '@/tools/registry'

const EXEMPLOS = [
  { rotulo: 'um JWT', valor: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IlJhZmFlbCJ9.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U' },
  { rotulo: 'um CEP', valor: '01310-100' },
  { rotulo: 'um JSON', valor: '{"projeto":"kubex","ativo":true,"versao":3}' },
  { rotulo: 'uma cor', valor: '#35a7d4' },
  { rotulo: 'uma conta', valor: '1500*1.3' },
]

export function OmniboxView() {
  const [entrada, setEntrada] = useState('')
  const [escolhido, setEscolhido] = useState<string | null>(null)
  const ref = useRef<HTMLTextAreaElement>(null)

  // Detectar a cada tecla é barato, mas deferido mantém a digitação fluida
  // mesmo colando um JSON gigante.
  const adiado = useDeferredValue(entrada)
  const deteccoes = useMemo(() => detectar(adiado), [adiado])

  // O usuário pode sobrepor o palpite clicando em "serve também".
  const ativa = deteccoes.find((d) => d.slug === escolhido) ?? deteccoes[0]
  const alternativas = deteccoes.filter((d) => d.slug !== ativa?.slug)
  const tool = ativa ? getTool(ativa.slug) : undefined

  function usarExemplo(valor: string) {
    setEntrada(valor)
    setEscolhido(null)
    ref.current?.focus()
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Campo principal */}
      <section className="relative">
        <div
          aria-hidden
          className="blueprint-grid pointer-events-none absolute -inset-x-8 -top-10 h-56 opacity-60"
        />
        <div className="relative">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Cole qualquer coisa. Eu descubro o resto.
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Token, JSON, CEP, cor, documento, conta de padaria — a ferramenta certa abre
            sozinha, já com o resultado.
          </p>

          <div className="relative mt-5">
            <textarea
              ref={ref}
              value={entrada}
              onChange={(e) => {
                setEntrada(e.target.value)
                setEscolhido(null)
              }}
              rows={3}
              spellCheck={false}
              autoFocus
              aria-label="Cole ou digite qualquer coisa"
              placeholder="cole aqui…"
              className={cn(
                'w-full resize-y rounded-xl border bg-surface p-4 font-mono text-sm text-ink',
                'placeholder:text-ink-subtle focus:outline-none',
                ativa ? 'border-accent' : 'border-line-strong focus:border-accent',
              )}
            />
            {entrada && (
              <button
                onClick={() => {
                  setEntrada('')
                  setEscolhido(null)
                }}
                className="absolute right-3 top-3 text-xs text-ink-subtle hover:text-ink"
              >
                limpar
              </button>
            )}
          </div>

          {/* Sinal de detecção */}
          <div className="mt-3 flex min-h-7 flex-wrap items-center gap-2 text-xs">
            {ativa ? (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent bg-accent-soft px-2.5 py-1 font-semibold text-accent">
                  <Sparkles size={12} />
                  detectei: {ativa.tipo}
                </span>
                {ativa.detalhe && <span className="text-ink-muted">{ativa.detalhe}</span>}
                {alternativas.length > 0 && (
                  <>
                    <span className="text-ink-subtle">· serve também:</span>
                    {alternativas.map((d) => (
                      <button
                        key={d.slug}
                        onClick={() => setEscolhido(d.slug)}
                        className="rounded-full border border-line px-2.5 py-1 text-ink-muted transition-colors hover:border-accent hover:text-accent"
                      >
                        {d.tipo}
                      </button>
                    ))}
                  </>
                )}
              </>
            ) : entrada.trim().length > 1 ? (
              <span className="text-ink-subtle">
                Não reconheci o formato — escolha uma ferramenta abaixo.
              </span>
            ) : (
              <span className="flex flex-wrap items-center gap-1.5 text-ink-subtle">
                <CornerDownLeft size={12} /> experimente:
                {EXEMPLOS.map((ex) => (
                  <button
                    key={ex.rotulo}
                    onClick={() => usarExemplo(ex.valor)}
                    className="rounded-full border border-line px-2.5 py-1 transition-colors hover:border-accent hover:text-accent"
                  >
                    {ex.rotulo}
                  </button>
                ))}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Resultado: a ferramenta rodando aqui mesmo */}
      {ativa && tool && (
        <section className="rounded-xl border border-line bg-surface">
          <header className="flex items-center gap-2 border-b border-line px-4 py-2.5">
            <tool.icon size={15} className="text-accent" />
            <h2 className="text-sm font-semibold text-ink">{tool.name}</h2>
            <Link
              to={`/ferramentas/${tool.slug}`}
              className="ml-auto inline-flex items-center gap-1 text-xs text-ink-muted transition-colors hover:text-accent"
            >
              abrir em página <ArrowRight size={12} />
            </Link>
          </header>
          <div className="p-4">
            <InlineTool slug={ativa.slug} initialValue={ativa.valor} />
          </div>
        </section>
      )}

      {/* Catálogo compacto */}
      <CompactIndex titulo={ativa ? 'Todas as ferramentas' : undefined} />
    </div>
  )
}
