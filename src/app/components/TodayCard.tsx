import { ArrowUpRight, Check } from 'lucide-react'
import { Link } from 'react-router'

import type { TodayRow } from '../academy/today'
import { cx } from '../lib/cx'
import { Chip, Patch } from './ui'

/**
 * Today's Three. Each row is one link: the whole row is the tap target, and
 * the tick and the count come from the record, never from a guess. A finished
 * task keeps its row so the day shows what was done, not only what is left.
 */
export function TodayCard({ rows }: { rows: TodayRow[] }) {
  if (!rows.length) return null
  const done = rows.filter((row) => row.done).length
  const all = done === rows.length

  return (
    <Patch flat aria-labelledby="today-three" className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">Today's Three</p>
          <h2 id="today-three" className="text-[17px] font-black leading-tight tracking-[-0.01em]">
            {all ? 'All done for today.' : `${rows.length} small ${rows.length === 1 ? 'thing' : 'things'} for today.`}
          </h2>
        </div>
        <Chip tone={all ? 'lime' : 'paper'}>
          {done} of {rows.length} done
        </Chip>
      </div>

      <ul className="mt-3 flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row.id}>
            <Link
              to={row.to}
              className={cx(
                'flex items-center gap-3 rounded-[12px] border-2 border-ink px-3 py-2.5 transition-colors',
                row.done ? 'bg-lime/30 hover:bg-lime/40' : 'bg-paper hover:bg-lime/20',
              )}
            >
              <span
                aria-hidden
                className={cx(
                  'grid size-6 shrink-0 place-items-center rounded-full border-2 border-ink',
                  row.done ? 'bg-lime' : 'bg-card',
                )}
              >
                {row.done ? <Check className="size-3.5" strokeWidth={4} /> : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cx('block text-[13.5px] font-extrabold leading-tight', row.done && 'text-ink-soft')}>
                  {row.title}
                </span>
                <span className="mt-0.5 block text-[11.5px] font-semibold leading-snug text-ink-soft">{row.detail}</span>
              </span>
              <span className="shrink-0 text-[11.5px] font-extrabold tabular-nums text-ink-soft">
                {row.done ? 'Done' : `${row.count} of ${row.need}`}
              </span>
              <ArrowUpRight className="size-4 shrink-0 text-ink-faint" strokeWidth={3} />
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-[10.5px] font-semibold leading-relaxed text-ink-faint">
        Resets at midnight. The app sends no reminders — this board is here when you open it.
      </p>
      <p className="mt-1 text-[10.5px] font-semibold leading-relaxed text-ink-faint">
        Built from the record on this device, so a second device can show a different count.
      </p>
    </Patch>
  )
}
