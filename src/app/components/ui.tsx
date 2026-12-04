import { ChevronDown } from 'lucide-react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import { cx } from '../lib/cx'

// Chunky patch-styled controls: 2.5px ink borders and a hard offset shadow.

type Variant = 'ink' | 'lime' | 'paper' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

const buttonBase =
  'inline-flex select-none items-center justify-center gap-2 rounded-[14px] border-[2.5px] border-ink font-bold tracking-[-0.01em] transition-[transform,box-shadow,background-color,color] duration-100 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:pointer-events-none disabled:opacity-45'

const variants: Record<Variant, string> = {
  ink: 'bg-ink text-paper shadow-[4px_4px_0_var(--color-ink)]',
  lime: 'bg-lime text-ink shadow-[4px_4px_0_var(--color-ink)]',
  paper: 'bg-card text-ink shadow-[4px_4px_0_var(--color-ink)]',
  ghost: 'border-transparent bg-transparent text-ink-soft shadow-none hover:bg-ink/6',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-[13px]',
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-13 px-7 text-[17px]',
}

/**
 * The button's own classes, so a router link can be the button instead of a
 * button nested inside a link (invalid markup, and two tab stops for one
 * action).
 */
export function buttonClass(variant: Variant = 'paper', size: Size = 'md', className?: string) {
  return cx(buttonBase, variants[variant], sizes[size], className)
}

export function Button({
  variant = 'paper',
  size = 'md',
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<'button'> & { variant?: Variant; size?: Size }) {
  return (
    <button type="button" className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </button>
  )
}

export const controlClass =
  'w-full rounded-[14px] border-[2.5px] border-ink bg-card px-3.5 text-[15px] font-semibold text-ink shadow-[3px_3px_0_var(--color-ink)] outline-none transition-shadow placeholder:font-medium placeholder:text-ink-faint focus:shadow-[3px_3px_0_var(--color-blue)] disabled:opacity-60'

export function Input({ className, ...rest }: ComponentPropsWithoutRef<'input'>) {
  return <input className={cx(controlClass, 'h-11', className)} {...rest} />
}

export function Select({ className, children, ...rest }: ComponentPropsWithoutRef<'select'>) {
  return (
    <span className={cx('relative block', className)}>
      <select className={cx(controlClass, 'h-11 appearance-none pr-10')} {...rest}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink" strokeWidth={3} />
    </span>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">{label}</span>
      {children}
      {hint && <span className="text-[12px] font-medium text-ink-faint">{hint}</span>}
    </label>
  )
}

export function Patch({
  className,
  children,
  flat,
  ...rest
}: ComponentPropsWithoutRef<'section'> & { flat?: boolean }) {
  return (
    <section className={cx('rounded-[22px] border-[2.5px] border-ink bg-card', flat ? '' : 'shadow-[6px_6px_0_var(--color-ink)]', className)} {...rest}>
      {children}
    </section>
  )
}

type ChipTone = 'lime' | 'blue' | 'clay' | 'berry' | 'cyan' | 'ink' | 'paper'

const chipTones: Record<ChipTone, string> = {
  lime: 'bg-lime text-ink',
  blue: 'bg-blue text-white',
  clay: 'bg-clay text-ink',
  berry: 'bg-berry text-ink',
  cyan: 'bg-cyan text-ink',
  ink: 'bg-ink text-paper',
  paper: 'bg-paper text-ink',
}

export function Chip({ tone = 'paper', className, children }: { tone?: ChipTone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-[8px] border-2 border-ink px-2 py-0.5 text-[10.5px] font-extrabold uppercase tracking-[0.1em]',
        chipTones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Meter({ value, tone = 'lime', className }: { value: number; tone?: ChipTone; className?: string }) {
  return (
    <div className={cx('h-3.5 overflow-hidden rounded-full border-[2.5px] border-ink bg-paper', className)}>
      <div
        className={cx('h-full rounded-full transition-[width] duration-500 ease-out', chipTones[tone].split(' ')[0])}
        style={{ width: `${value <= 0 ? 0 : Math.max(2, Math.min(100, value))}%` }}
      />
    </div>
  )
}

export function Stat({ label, value, note, tone = 'paper' }: { label: string; value: string | number; note?: string; tone?: ChipTone }) {
  return (
    <div className={cx('rounded-[16px] border-[2.5px] border-ink p-3.5', chipTones[tone])}>
      <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] opacity-70">{label}</p>
      <p className="mt-1 text-[26px] font-black leading-none tabular-nums">{value}</p>
      {note && <p className="mt-1 text-[11.5px] font-semibold opacity-75">{note}</p>}
    </div>
  )
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <h2 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">{children}</h2>
      {right}
    </div>
  )
}
