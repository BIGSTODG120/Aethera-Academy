import type { CSSProperties, ReactNode } from 'react'

import { useInView } from '../lib/motion'
import { cx } from '../lib/cx'

/**
 * A block that fades and rises once as it enters the viewport. Motion is a
 * decoration here: the content is present and readable without it, and the
 * reduce-motion rule in styles.css removes the transition entirely.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'section' | 'article' | 'li'
}) {
  const { ref, inView } = useInView<HTMLDivElement>()
  const style: CSSProperties = { transitionDelay: `${Math.min(delay, 240)}ms` }

  return (
    <Tag ref={ref as never} data-reveal={inView ? 'in' : 'out'} style={style} className={cx(className)}>
      {children}
    </Tag>
  )
}
