import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-24 text-center">
      <p className="font-mono text-5xl font-bold text-accent">404</p>
      <h1 className="font-display text-xl font-bold text-ink">Página não encontrada</h1>
      <p className="text-sm text-ink-muted">
        O endereço não existe ou a ferramenta foi movida.
      </p>
      <Link to="/ferramentas" className="mt-2">
        <Button>Ver as ferramentas</Button>
      </Link>
    </div>
  )
}
