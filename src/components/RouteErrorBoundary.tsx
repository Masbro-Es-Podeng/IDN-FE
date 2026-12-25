import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Tombol } from './ui'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

/**
 * Route-level error boundary so lazy chunk load errors or unexpected render errors
 * recover cleanly without leaving a blank screen.
 */
export class RouteErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Intentionally omit raw error payloads from console/UI to avoid leaking details.
  }

  private reset = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-md space-y-3 rounded-2xl border border-garis bg-surface p-6 text-center" role="alert">
          <h1 className="font-display text-[20px] font-bold">Halaman gagal dimuat</h1>
          <p className="text-[14px] text-muted">
            Terjadi gangguan saat memuat modul halaman ini. Coba muat ulang halaman tanpa kehilangan sesi akunmu.
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <Tombol varian="primary" onClick={this.reset}>Coba lagi</Tombol>
            <Tombol varian="secondary" onClick={() => window.location.reload()}>Muat ulang</Tombol>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
