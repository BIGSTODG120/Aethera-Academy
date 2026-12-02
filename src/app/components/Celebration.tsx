import { useEffect, useState } from 'react'

import { usePrefersReducedMotion } from '../lib/motion'

// A short burst of drawn confetti on a fixed overlay. No library, no canvas:
// twelve squares in the brand palette with a deterministic spread, cleaned up
// by a timer. Reduced motion means no burst at all, not a slower one.

const COLORS = ['var(--color-lime)', 'var(--color-cyan)', 'var(--color-blue)', 'var(--color-clay)', 'var(--color-berry)']

const PIECES = Array.from({ length: 14 }, (_, index) => {
  const angle = (index / 14) * Math.PI * 2
  const distance = 90 + (index % 5) * 26
  return {
    x: Math.round(Math.cos(angle) * distance),
    y: Math.round(Math.sin(angle) * distance) - 40,
    rotate: (index % 2 === 0 ? 1 : -1) * (120 + index * 18),
    color: COLORS[index % COLORS.length],
    size: 7 + (index % 3) * 3,
    delay: (index % 4) * 24,
  }
})

export type CelebrationVariant = 'small' | 'run' | 'streak' | 'rank'

export function Celebration({ run, variant = 'small' }: { run: number; variant?: CelebrationVariant }) {
  const reduced = usePrefersReducedMotion()
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (!run || reduced) return
    setActive(run)
    const timer = setTimeout(() => setActive(0), variant === 'run' || variant === 'rank' ? 1500 : 1100)
    return () => clearTimeout(timer)
  }, [reduced, run, variant])

  if (!active || reduced) return null

  const scale = variant === 'small' ? 0.7 : 1

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div className="absolute left-1/2 top-1/3">
        {PIECES.map((piece, index) => (
          <span
            key={`${active}-${index}`}
            className="confetti-piece absolute block rounded-[2px]"
            style={{
              width: piece.size * scale,
              height: piece.size * scale,
              background: piece.color,
              animationDelay: `${piece.delay}ms`,
              ['--confetti-x' as string]: `${piece.x * scale}px`,
              ['--confetti-y' as string]: `${piece.y * scale}px`,
              ['--confetti-r' as string]: `${piece.rotate}deg`,
            }}
          />
        ))}
      </div>
    </div>
  )
}
