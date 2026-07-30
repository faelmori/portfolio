import { Component, type ErrorInfo, type ReactNode } from 'react'

/**
 * Sem isto, QUALQUER erro de render derruba a árvore inteira e o usuário vê uma
 * página em branco — sem pista do que houve. Aqui o erro vira uma tela legível,
 * com a mensagem à mão para reportar.
 */
interface Props {
  children: ReactNode
}

interface State {
  erro: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { erro: null }

  static getDerivedStateFromError(erro: Error): State {
    return { erro }
  }

  componentDidCatch(erro: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', erro, info.componentStack)
  }

  render() {
    const { erro } = this.state
    if (!erro) return this.props.children

    return (
      <div className="mx-auto flex max-w-lg flex-col items-start gap-3 px-4 py-20">
        <h1 className="font-display text-2xl font-bold text-ink">Algo quebrou aqui</h1>
        <p className="text-sm text-ink-muted">
          Esta parte do site falhou ao carregar. Recarregar costuma resolver; se
          persistir, a mensagem abaixo ajuda a identificar o problema.
        </p>
        <pre className="w-full overflow-x-auto rounded-lg border border-line bg-raised p-3 font-mono text-xs text-ink-muted">
          {erro.message}
        </pre>
        <div className="flex gap-2">
          <button
            onClick={() => window.location.reload()}
            className="h-10 rounded-lg bg-accent px-4 text-sm font-medium text-accent-ink hover:brightness-110"
          >
            Recarregar
          </button>
          <button
            onClick={() => this.setState({ erro: null })}
            className="h-10 rounded-lg border border-line-strong px-4 text-sm font-medium text-ink hover:border-accent"
          >
            Tentar de novo
          </button>
        </div>
      </div>
    )
  }
}
