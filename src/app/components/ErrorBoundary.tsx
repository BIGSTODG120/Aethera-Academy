import { Component, type ErrorInfo, type ReactNode } from 'react'

// One throw inside a page used to replace the whole academy with a blank
// screen: the nav, the learner's progress and any way back. This keeps the
// shell alive and offers a reload or a way home. Nothing is reported anywhere —
// there is no server and no tracking in this app.

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error('Aethera page error', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <section className="mx-auto flex w-full max-w-[620px] flex-col gap-3 rounded-[22px] border-[2.5px] border-ink bg-card p-6 shadow-[6px_6px_0_var(--color-ink)]">
        <p className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-ink-faint">Something broke</p>
        <h1 className="text-[26px] font-black leading-none tracking-[-0.03em]">This page stopped.</h1>
        <p className="text-[13px] font-semibold leading-relaxed text-ink-soft">
          Your progress is still on this device. Reload the page, or go home and pick another lab.
        </p>
        <p className="rounded-[10px] border-2 border-dashed border-ink/25 bg-paper px-3 py-2 text-[11.5px] font-bold text-ink-soft">
          {error.message || 'Unknown error'}
        </p>
        <div className="mt-1 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex h-11 items-center justify-center rounded-[14px] border-[2.5px] border-ink bg-ink px-5 text-[15px] font-bold text-paper shadow-[4px_4px_0_var(--color-ink)]"
          >
            Reload
          </button>
          <a
            href={import.meta.env.BASE_URL}
            className="inline-flex h-11 items-center justify-center rounded-[14px] border-[2.5px] border-ink bg-card px-5 text-[15px] font-bold text-ink shadow-[4px_4px_0_var(--color-ink)]"
          >
            Home
          </a>
        </div>
      </section>
    )
  }
}
