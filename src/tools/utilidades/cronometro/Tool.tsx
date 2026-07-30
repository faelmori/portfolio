import { Flag, Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, Card } from '@/components/ui'
import { cn } from '@/lib/cn'

type Modo = 'cronometro' | 'pomodoro'

const CICLOS = { foco: 25 * 60, curta: 5 * 60, longa: 15 * 60 } as const
type Ciclo = keyof typeof CICLOS

function mmss(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  const cs = String(Math.floor((Math.max(0, ms) % 1000) / 10)).padStart(2, '0')
  return `${m}:${s}.${cs}`
}

export default function Cronometro() {
  const [modo, setModo] = useState<Modo>('cronometro')
  const [rodando, setRodando] = useState(false)
  const [ms, setMs] = useState(0)
  const [voltas, setVoltas] = useState<number[]>([])
  const [ciclo, setCiclo] = useState<Ciclo>('foco')

  const inicio = useRef(0)
  const acumulado = useRef(0)
  const raf = useRef<number | null>(null)

  // Tempo real vem de Date.now(), não da contagem de frames — assim não
  // atrasa quando a aba perde o foco e o rAF é estrangulado.
  useEffect(() => {
    if (!rodando) return
    inicio.current = Date.now()

    const tick = () => {
      const decorrido = acumulado.current + (Date.now() - inicio.current)
      setMs(modo === 'cronometro' ? decorrido : CICLOS[ciclo] * 1000 - decorrido)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)

    return () => {
      if (raf.current) cancelAnimationFrame(raf.current)
      acumulado.current += Date.now() - inicio.current
    }
  }, [rodando, modo, ciclo])

  // Pomodoro terminou.
  useEffect(() => {
    if (modo === 'pomodoro' && rodando && ms <= 0) {
      setRodando(false)
      setMs(0)
    }
  }, [ms, modo, rodando])

  function zerar() {
    setRodando(false)
    acumulado.current = 0
    setMs(modo === 'cronometro' ? 0 : CICLOS[ciclo] * 1000)
    setVoltas([])
  }

  function trocarModo(m: Modo) {
    setModo(m)
    setRodando(false)
    acumulado.current = 0
    setMs(m === 'cronometro' ? 0 : CICLOS[ciclo] * 1000)
    setVoltas([])
  }

  function trocarCiclo(c: Ciclo) {
    setCiclo(c)
    setRodando(false)
    acumulado.current = 0
    setMs(CICLOS[c] * 1000)
  }

  const acabando = modo === 'pomodoro' && ms > 0 && ms < 60_000

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {(['cronometro', 'pomodoro'] as Modo[]).map((m) => (
          <button
            key={m}
            onClick={() => trocarModo(m)}
            aria-pressed={modo === m}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-medium transition',
              modo === m
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-line bg-surface text-ink-muted hover:text-ink',
            )}
          >
            {m === 'cronometro' ? 'Cronômetro' : 'Pomodoro'}
          </button>
        ))}
      </div>

      {modo === 'pomodoro' && (
        <div className="flex gap-2">
          {(Object.keys(CICLOS) as Ciclo[]).map((c) => (
            <button
              key={c}
              onClick={() => trocarCiclo(c)}
              aria-pressed={ciclo === c}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-xs',
                ciclo === c ? 'border-accent text-accent' : 'border-line text-ink-muted',
              )}
            >
              {c === 'foco' ? 'Foco 25min' : c === 'curta' ? 'Pausa 5min' : 'Pausa 15min'}
            </button>
          ))}
        </div>
      )}

      <Card className="flex flex-col items-center gap-5 py-8">
        <p
          className={cn(
            'tabular font-mono text-5xl font-bold sm:text-6xl',
            acabando ? 'text-accent' : 'text-ink',
          )}
          role="timer"
          aria-live="off"
        >
          {mmss(ms)}
        </p>

        <div className="flex gap-2">
          <Button onClick={() => setRodando((v) => !v)}>
            {rodando ? <Pause size={16} /> : <Play size={16} />}
            {rodando ? 'Pausar' : 'Iniciar'}
          </Button>
          {modo === 'cronometro' && (
            <Button
              variant="outline"
              onClick={() => setVoltas((v) => [ms, ...v])}
              disabled={!rodando}
            >
              <Flag size={16} />
              Volta
            </Button>
          )}
          <Button variant="ghost" onClick={zerar}>
            <RotateCcw size={16} />
            Zerar
          </Button>
        </div>
      </Card>

      {voltas.length > 0 && (
        <Card className="flex flex-col gap-1 p-0">
          {voltas.map((v, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b border-line px-4 py-2 text-sm last:border-0"
            >
              <span className="text-ink-muted">Volta {voltas.length - i}</span>
              <span className="tabular font-mono text-ink">{mmss(v)}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}
