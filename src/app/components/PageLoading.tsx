import { useEffect, useState } from 'react'

/**
 * The fallback for a page chunk that is still downloading. It waits ~150 ms
 * before appearing, so a cached page (or a fast link) never flashes a loading
 * card, and a slow one gets a visible, announced status instead of a blank
 * panel. `role="status"` is the whole announcement: no aria-live needed.
 */
export function PageLoading() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 150)
    return () => clearTimeout(timer)
  }, [])

  if (!show) return null

  return (
    <div role="status" className="mx-auto flex min-h-[38vh] max-w-[520px] items-center justify-center px-4">
      <span className="rounded-[13px] border-[2.5px] border-ink bg-card px-4 py-2.5 text-[13px] font-extrabold text-ink-soft shadow-[3px_3px_0_var(--color-ink)]">
        Loading this page…
      </span>
    </div>
  )
}
