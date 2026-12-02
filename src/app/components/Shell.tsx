import { Flame, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router'

import { computeRank } from '../academy/curriculum'
import { useAcademy } from '../academy/store'
import { cx } from '../lib/cx'
import { useSound } from './SoundProvider'
import { KipMark } from './Crest'

const navLink =
  'inline-flex h-9 items-center rounded-[11px] px-3 text-[13.5px] font-bold tracking-[-0.01em] transition-colors'

export function Wordmark({ compact }: { compact?: boolean }) {
  return (
    <span className="flex flex-col leading-none">
      <span className="text-[16px] font-black tracking-[0.14em]">AETHERA</span>
      <span className={cx('text-[9.5px] font-extrabold uppercase tracking-[0.3em] text-ink-soft', compact && 'hidden sm:block')}>Academy</span>
    </span>
  )
}

export function Shell() {
  const { data } = useAcademy()
  const { on: soundOn, toggle: toggleSound } = useSound()
  const location = useLocation()
  const rank = computeRank(data.xp)

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <header className="no-print sticky top-0 z-30 border-b-[2.5px] border-ink bg-paper/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1080px] items-center justify-between gap-3 px-4 sm:px-7">
          <NavLink to="/" className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-[12px] border-[2.5px] border-ink bg-lime shadow-[3px_3px_0_var(--color-ink)]">
              <KipMark className="size-7" />
            </span>
            <Wordmark />
          </NavLink>

          <nav className="hidden items-center gap-1 sm:flex">
            {[
              ['/', 'Home', true],
              ['/play', 'Play', false],
              ['/rewards', 'Awards', false],
              ['/services', 'Services', false],
              ['/progress', 'Progress', false],
              ['/parent', 'Parent', false],
            ].map(([to, label, end]) => (
              <NavLink
                key={to as string}
                to={to as string}
                end={end as boolean}
                className={({ isActive }) => cx(navLink, isActive ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-ink/6 hover:text-ink')}
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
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
              <Flame className="size-4 text-clay-deep" strokeWidth={2.6} />
              {data.streak}
            </span>
            <span className="hidden h-9 items-center gap-1.5 rounded-[11px] border-[2.5px] border-ink bg-lime px-2.5 text-[13px] font-extrabold tabular-nums sm:inline-flex">
              <Sparkles className="size-4" strokeWidth={2.6} />
              {data.xp}
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">xp</span>
            </span>
            <span className="hidden rounded-[11px] border-[2.5px] border-ink bg-blue px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-white md:inline-flex">
              {rank.title}
            </span>
          </div>
        </div>
        <div
          className="h-[5px] w-full bg-[linear-gradient(90deg,var(--color-lime)_0%,var(--color-cyan)_28%,var(--color-blue)_52%,var(--color-clay)_76%,var(--color-berry)_100%)]"
          aria-hidden
        />
      </header>

      <main className="mx-auto w-full max-w-[1080px] px-4 py-7 sm:px-7 sm:py-10">
        <div key={location.pathname} className="page-enter">
          <Outlet />
        </div>
      </main>

      <footer className="no-print mx-auto hidden max-w-[1080px] items-center justify-between gap-3 px-7 pb-10 text-[11.5px] font-semibold text-ink-faint sm:flex">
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

      <nav className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 gap-1 border-t-[2.5px] border-ink bg-paper/95 p-2 backdrop-blur-md sm:hidden">
        {[
          ['/', 'Home', true],
          ['/play', 'Play', false],
          ['/rewards', 'Awards', false],
          ['/services', 'Services', false],
          ['/progress', 'Progress', false],
          ['/parent', 'Parent', false],
        ].map(([to, label, end]) => (
          <NavLink
            key={to as string}
            to={to as string}
            end={end as boolean}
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
