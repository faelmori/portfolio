import { useCallback, useEffect, useState } from 'react'

/**
 * Três formas de chegar na mesma ferramenta — a pessoa escolhe como trabalha:
 * - omnibox: cola algo, o site detecta e já resolve (padrão)
 * - indice:  lista densa, teclado primeiro
 * - bancada: várias ferramentas abertas lado a lado
 */
export type ViewMode = 'omnibox' | 'indice' | 'bancada'

export const VIEW_MODES: { id: ViewMode; label: string; hint: string }[] = [
  { id: 'omnibox', label: 'Omnibox', hint: 'Cole algo e eu descubro a ferramenta' },
  { id: 'indice', label: 'Índice', hint: 'Lista densa, varredura rápida' },
  { id: 'bancada', label: 'Bancada', hint: 'Várias ferramentas abertas juntas' },
]

const STORAGE_KEY = 'portfolio:view-mode'

function inicial(): ViewMode {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved === 'indice' || saved === 'bancada' || saved === 'omnibox' ? saved : 'omnibox'
}

export function useViewMode() {
  const [mode, setMode] = useState<ViewMode>(inicial)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode)
  }, [mode])

  const trocar = useCallback((m: ViewMode) => setMode(m), [])

  return { mode, trocar }
}
