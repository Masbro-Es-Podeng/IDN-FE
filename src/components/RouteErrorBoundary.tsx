import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Tombol } from './ui'
import { IconAlertCircle } from './ui/Icons'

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
        <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-12">
          <div
            className="card w-full max-w-[460px] space-y-4 p-6 text-left"
            role="alert"
          >
            <div className="flex items-start gap-3">
              <IconAlertCircle size={22} className="mt-0.5 text-error" />
              <div className="space-y-1">
                <h1 className="type-h3 text-text">Halaman gagal dimuat</h1>
                <p className="type-caption text-text-muted">
                  Terjadi gangguan saat memuat modul halaman ini. Coba muat ulang halaman tanpa kehilangan sesi akunmu.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Tombol varian="primary" onClick={this.reset}>
                Coba lagi
              </Tombol>
              <Tombol varian="secondary" onClick={() => window.location.reload()}>
                Muat ulang
              </Tombol>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
