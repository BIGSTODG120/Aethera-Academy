import { Flame, Music, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { Suspense, useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'

import { computeRank } from '../academy/curriculum'
import { useAcademy } from '../academy/store'
import { cx } from '../lib/cx'
import { useMusic } from './MusicProvider'
import { useSound } from './SoundProvider'
import { KipMark } from './Crest'
import { ErrorBoundary } from './ErrorBoundary'
import { PageLoading } from './PageLoading'
import { SaveWarning } from './SaveWarning'

const navLink =
  'inline-flex h-9 items-center rounded-[11px] px-3 text-[13.5px] font-bold tracking-[-0.01em] transition-colors'

/** One list for the desktop bar and the phone bar, so the two cannot drift. */
const NAV: { to: string; label: string; end: boolean }[] = [
  { to: '/', label: 'Home', end: true },
  { to: '/play', label: 'Play', end: false },
  { to: '/rewards', label: 'Awards', end: false },
  { to: '/services', label: 'Services', end: false },
  { to: '/progress', label: 'Progress', end: false },
  { to: '/parent', label: 'Parent', end: false },
]

export function Wordmark() {
  return (
    <span className="flex flex-col leading-none">
      <span className="text-[16px] font-black tracking-[0.14em]">AETHERA</span>
      <span className="text-[9.5px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">Academy</span>
    </span>
  )
}

export function Shell() {
  const { data } = useAcademy()
  const { on: soundOn, toggle: toggleSound } = useSound()
  const { playing: musicOn, toggle: toggleMusic } = useMusic()
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const firstRoute = useRef(true)

  // A new page starts at its heading, not wherever the header left the focus.
  // The first render is left alone: focusing main on load dropped the first
  // Tab into the page body, so the skip link never got its turn.
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false
      return
    }
    mainRef.current?.focus({ preventScroll: true })
  }, [location.pathname])
  const rank = computeRank(data.xp)

  return (
    <div className="min-h-screen pb-20 lg:pb-0">
      <a
        href="#main"
        className="no-print sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-[11px] focus:border-[2.5px] focus:border-ink focus:bg-lime focus:px-3 focus:py-2 focus:text-[13px] focus:font-extrabold focus:text-ink"
      >
        Skip to content
      </a>

      <header className="no-print sticky top-0 z-30 border-b-[2.5px] border-ink bg-paper/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1080px] items-center justify-between gap-3 px-4 sm:px-7">
          <NavLink to="/" className="flex shrink-0 items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-[12px] border-[2.5px] border-ink bg-lime shadow-[3px_3px_0_var(--color-ink)]">
              <KipMark className="size-7" />
            </span>
            <Wordmark />
          </NavLink>

          {/* The six links need room: they start at lg and the phone bar covers
              everything below it, so the header never has to squeeze. */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => cx(navLink, isActive ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-ink/6 hover:text-ink')}
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleMusic}
              aria-pressed={musicOn}
              aria-label={musicOn ? 'Turn background music off' : 'Turn background music on'}
              title={musicOn ? 'Background music on' : 'Background music off'}
              className={cx(
                'grid size-9 place-items-center rounded-[11px] border-[2.5px] border-ink transition-colors',
                musicOn ? 'bg-cyan' : 'bg-card text-ink-faint hover:text-ink',
              )}
            >
              <Music className="size-4" strokeWidth={2.8} />
            </button>
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundOn}
              aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
              title={soundOn ? 'Sound on' : 'Sound off'}
              className={cx(
                'grid size-9 place-items-center rounded-[11px] border-[2.5px] border-ink transition-colors',
                soundOn ? 'bg-lime' : 'bg-card text-ink-faint hover:text-ink',
              )}
            >
              {soundOn ? <Volume2 className="size-4" strokeWidth={2.8} /> : <VolumeX className="size-4" strokeWidth={2.8} />}
            </button>
            <span className="inline-flex h-9 items-center gap-1.5 rounded-[11px] border-[2.5px] border-ink bg-card px-2.5 text-[13px] font-extrabold tabular-nums">
              <Flame className="size-4 text-clay-deep" strokeWidth={2.6} aria-hidden />
              <span className="sr-only">Day streak: </span>
              {data.streak}
            </span>
            <span className="hidden h-9 items-center gap-1.5 rounded-[11px] border-[2.5px] border-ink bg-lime px-2.5 text-[13px] font-extrabold tabular-nums sm:inline-flex">
              <Sparkles className="size-4" strokeWidth={2.6} aria-hidden />
              <span className="sr-only">Experience: </span>
              {data.xp}
              <span className="text-[10px] font-bold uppercase tracking-wider">xp</span>
            </span>
            <span className="hidden rounded-[11px] border-[2.5px] border-ink bg-blue px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-white xl:inline-flex">
              {rank.title}
            </span>
          </div>
        </div>
        <div
          className="h-[5px] w-full bg-[linear-gradient(90deg,var(--color-lime)_0%,var(--color-cyan)_28%,var(--color-blue)_52%,var(--color-clay)_76%,var(--color-berry)_100%)]"
          aria-hidden
        />
      </header>

      {/* A refused write is invisible otherwise: the child keeps working and
          the work dies with the tab. This strip stays until a write lands. */}
      <SaveWarning />

      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-[1080px] px-4 py-7 outline-none sm:px-7 sm:py-10"
      >
        <div key={location.pathname} className="page-enter">
          <ErrorBoundary>
            {/* Pages are separate chunks: this boundary keeps the header up
                while the next one downloads, instead of blanking the shell. */}
            <Suspense fallback={<PageLoading />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </div>
      </main>

      <footer className="no-print mx-auto hidden max-w-[1080px] items-center justify-between gap-3 px-7 pb-10 text-[11.5px] font-semibold text-ink-faint lg:flex">
        <span>Aethera Academy · open-source academy · AGPL-3.0</span>
        <div className="flex items-center gap-4">
          <NavLink to="/services" className="font-bold underline decoration-2 underline-offset-2 hover:text-ink">
            Services
          </NavLink>
          <NavLink to="/welcome" className="font-bold underline decoration-2 underline-offset-2 hover:text-ink">
            Marketing page
          </NavLink>
          <span>Progress stays on this device.</span>
        </div>
      </footer>

      <nav
        className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 gap-1 border-t-[2.5px] border-ink bg-paper/95 p-2 backdrop-blur-md lg:hidden"
        aria-label="Quick links"
      >
        {NAV.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cx('flex h-11 items-center justify-center rounded-[11px] text-[11px] font-bold', isActive ? 'bg-ink text-paper' : 'text-ink-soft')
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
