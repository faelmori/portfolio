import { Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'
import { InlineTool } from '@/components/tools/InlineTool'
import { EmptyState } from '@/components/ui'
import { getTool, TOOLS } from '@/tools/registry'
import { getCategory } from '@/tools/categories'

const STORAGE_KEY = 'portfolio:bancada'

/**
 * Bancada: várias ferramentas abertas ao mesmo tempo, como numa oficina.
 * Resolve o fluxo real de quem encadeia tarefas — decodificar um base64, jogar o
 * JSON no formatador e conferir uma cor sem perder nenhum dos três de vista.
 * As fixadas ficam salvas entre visitas.
 */
export function BancadaView() {
  const [abertas, setAbertas] = useState<string[]>(() => {
    try {
      const salvo = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
      return Array.isArray(salvo) ? salvo.filter((s: string) => getTool(s)) : []
    } catch {
      return []
    }
  })
  const [escolhendo, setEscolhendo] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(abertas))
  }, [abertas])

  const adicionar = (slug: string) => {
    setAbertas((a) => (a.includes(slug) ? a : [...a, slug]))
    setEscolhendo(false)
  }
  const fechar = (slug: string) => setAbertas((a) => a.filter((s) => s !== slug))

  const disponiveis = TOOLS.filter((t) => !abertas.includes(t.slug))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <p className="font-mono text-xs text-ink-subtle">
          {abertas.length} {abertas.length === 1 ? 'ferramenta aberta' : 'ferramentas abertas'}
        </p>
        <button
          onClick={() => setEscolhendo((v) => !v)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent"
        >
          <Plus size={14} />
          Adicionar
        </button>
      </div>

      {escolhendo && (
        <div className="rounded-xl border border-line bg-surface p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Escolha uma ferramenta
          </p>
          <div className="flex flex-wrap gap-1.5">
            {disponiveis.map((t) => {
              const cat = getCategory(t.category)
              return (
                <button
                  key={t.slug}
                  onClick={() => adicionar(t.slug)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink-muted transition-colors hover:border-accent hover:text-accent"
                >
                  <t.icon size={13} className={cat.tint.fg} />
                  {t.name}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {abertas.length === 0 ? (
        <EmptyState
          icon={<Plus size={32} />}
          title="Bancada vazia"
          hint="Adicione ferramentas e elas ficam abertas lado a lado — úteis quando uma alimenta a outra."
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {abertas.map((slug) => {
            const tool = getTool(slug)
            if (!tool) return null
            const cat = getCategory(tool.category)
            return (
              <section
                key={slug}
                className={cn('flex flex-col rounded-xl border border-line bg-surface')}
              >
                <header className="flex items-center gap-2 border-b border-line px-3 py-2">
                  <tool.icon size={14} className={cat.tint.fg} />
                  <h2 className="text-sm font-semibold text-ink">{tool.name}</h2>
                  <button
                    onClick={() => fechar(slug)}
                    aria-label={`Fechar ${tool.name}`}
                    className="ml-auto text-ink-subtle transition-colors hover:text-ink"
                  >
                    <X size={15} />
                  </button>
                </header>
                <div className="p-3">
                  <InlineTool slug={slug} />
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
