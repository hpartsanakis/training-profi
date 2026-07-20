import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

type Props = { children: ReactNode }
type State = { hasError: boolean; message: string }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Training Profi UI error', error, info)
  }

  private reset = () => {
    this.setState({ hasError: false, message: '' })
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="fatal-error" role="alert">
        <AlertTriangle size={42} aria-hidden="true" />
        <h1>Diese Ansicht konnte nicht geladen werden.</h1>
        <p>Deine lokal gespeicherten Daten bleiben erhalten. Lade die App neu und versuche es erneut.</p>
        {this.state.message && <details><summary>Technische Details</summary><code>{this.state.message}</code></details>}
        <button type="button" className="primary-button" onClick={this.reset}>
          <RotateCcw size={18} /> App neu laden
        </button>
      </main>
    )
  }
}
