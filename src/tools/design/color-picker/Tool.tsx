import { useMemo, useState } from 'react'
import { Card, CopyButton, Field } from '@/components/ui'
import type { ToolProps } from '@/tools/types'

/* ── Conversões ──────────────────────────────────────────────────────────── */

function hexParaRgb(hex: string): [number, number, number] | null {
  let h = hex.trim().replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}$/i.test(h)) return null
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ]
}

const rgbParaHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')

function rgbParaHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l * 100]

  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
  else if (max === g) h = ((b - r) / d + 2) / 6
  else h = ((r - g) / d + 4) / 6
  return [h * 360, s * 100, l * 100]
}

function hslParaRgb(h: number, s: number, l: number): [number, number, number] {
  h /= 360
  s /= 100
  l /= 100
  if (s === 0) return [l * 255, l * 255, l * 255]

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const conv = (t: number) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  return [conv(h + 1 / 3) * 255, conv(h) * 255, conv(h - 1 / 3) * 255]
}

/** Luminância relativa (WCAG) — base do cálculo de contraste. */
function luminancia(r: number, g: number, b: number): number {
  const [lr, lg, lb] = [r, g, b].map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb
}

function contraste(rgb: [number, number, number], alvo: [number, number, number]): number {
  const l1 = luminancia(...rgb)
  const l2 = luminancia(...alvo)
  const [claro, escuro] = l1 > l2 ? [l1, l2] : [l2, l1]
  return (claro + 0.05) / (escuro + 0.05)
}

/* ── Componente ──────────────────────────────────────────────────────────── */

const NIVEIS = [95, 90, 80, 70, 60, 50, 40, 30, 20, 10]

export default function ColorPicker({ initialValue = '' }: ToolProps) {
  const [hex, setHex] = useState(initialValue || '#35a7d4')

  const rgb = hexParaRgb(hex)
  const hsl = rgb ? rgbParaHsl(...rgb) : null

  const escala = useMemo(() => {
    if (!hsl) return []
    return NIVEIS.map((l) => {
      const [r, g, b] = hslParaRgb(hsl[0], hsl[1], l)
      return { nivel: l, hex: rgbParaHex(r, g, b) }
    })
  }, [hsl])

  const contrasteBranco = rgb ? contraste(rgb, [255, 255, 255]) : 0
  const contrastePreto = rgb ? contraste(rgb, [0, 0, 0]) : 0
  const melhor = contrasteBranco > contrastePreto ? 'branco' : 'preto'
  const razaoMelhor = Math.max(contrasteBranco, contrastePreto)

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <input
          type="color"
          value={rgb ? hex : '#000000'}
          onChange={(e) => setHex(e.target.value)}
          aria-label="Selecionar cor"
          className="h-24 w-full cursor-pointer rounded-lg border border-line bg-transparent sm:w-32"
        />
        <div className="flex flex-1 flex-col gap-2">
          <Field label="HEX">
            <div className="flex gap-2">
              <input
                value={hex}
                onChange={(e) => setHex(e.target.value)}
                spellCheck={false}
                className="h-10 w-full rounded-lg border border-line bg-surface px-3 font-mono text-sm uppercase text-ink focus:border-accent focus:outline-none"
              />
              <CopyButton value={hex.toUpperCase()} label="" />
            </div>
          </Field>

          {rgb && hsl && (
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Valor label="RGB" valor={`${rgb.map(Math.round).join(', ')}`} />
              <Valor
                label="HSL"
                valor={`${Math.round(hsl[0])}°, ${Math.round(hsl[1])}%, ${Math.round(hsl[2])}%`}
              />
            </div>
          )}
        </div>
      </Card>

      {!rgb && (
        <p className="text-sm text-red-600 dark:text-red-400">
          HEX inválido — use o formato #RGB ou #RRGGBB.
        </p>
      )}

      {rgb && (
        <>
          <Card>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
              Contraste (WCAG)
            </p>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="text-ink">
                Texto <strong>{melhor}</strong> sobre esta cor:{' '}
                <span className="tabular font-mono">{razaoMelhor.toFixed(2)}:1</span>
              </span>
              <span
                className={
                  razaoMelhor >= 4.5
                    ? 'rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400'
                    : 'rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-400'
                }
              >
                {razaoMelhor >= 7 ? 'AAA' : razaoMelhor >= 4.5 ? 'AA' : 'Insuficiente'}
              </span>
            </div>
          </Card>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
              Escala de luminosidade
            </p>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {escala.map(({ nivel, hex: h }) => (
                <button
                  key={nivel}
                  onClick={() => setHex(h)}
                  title={h}
                  className="flex flex-col items-center gap-1"
                >
                  <span
                    className="h-12 w-full rounded-lg border border-line"
                    style={{ backgroundColor: h }}
                  />
                  <span className="font-mono text-[10px] text-ink-subtle">{nivel}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function Valor({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="rounded-lg bg-raised px-2.5 py-1.5">
      <span className="block text-[10px] font-semibold uppercase text-ink-subtle">
        {label}
      </span>
      <span className="font-mono text-ink">{valor}</span>
    </div>
  )
}
