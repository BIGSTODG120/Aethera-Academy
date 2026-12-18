import { useId } from 'react'

import { cx } from '../lib/cx'
import './mascots.css'

// Mascot reactions. Kip's expression and bounce change with the answer, and
// Sprout (the little green lifter) celebrates perfect runs. All motion is CSS
// only, brief, and disabled when the reader requests reduced motion.

export type KipMood = 'idle' | 'happy' | 'oops' | 'hint'

const MOOD_CLASS: Record<KipMood, string> = {
  idle: 'kip-idle',
  happy: 'kip-happy',
  oops: 'kip-oops',
  hint: 'kip-hint',
}

export function KipMascot({ mood = 'idle', className }: { mood?: KipMood; className?: string }) {
  const uid = useId().replace(/:/g, '')

  return (
    <svg viewBox="0 0 160 150" className={cx('kip', MOOD_CLASS[mood], className)} data-mascot-mood={mood} role="img" aria-label="Kip the Cyber-Fox" focusable="false">
      <defs>
        <radialGradient id={`kip-glow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--color-lime)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--color-lime)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {mood === 'happy' && (
        <g className="kip-sparkles" fill="var(--color-lime)" stroke="var(--color-ink)" strokeWidth="2">
          <path d="M28 34 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 z" />
          <path d="M132 24 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z" />
        </g>
      )}
      {mood === 'hint' && (
        <g className="kip-bulb">
          <circle cx="130" cy="42" r="14" fill={mood === 'hint' ? 'var(--color-lime)' : 'none'} stroke="var(--color-ink)" strokeWidth="3" />
          <path d="M126 58 h8" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" />
          <path d="M130 32 v12" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      <g className="kip-body">
        {/* A field jacket and curled tail connect the tutor to the explorer books. */}
        <path d="M113 130 Q140 101 146 110 Q154 131 127 140 Z" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="4" strokeLinejoin="round" />
        <path d="M139 112 Q145 109 146 114 L142 126 L133 124 Z" fill="var(--color-card)" />
        <path d="M54 123 Q80 114 106 123 L115 144 H45 Z" fill="var(--color-cyan)" stroke="var(--color-ink)" strokeWidth="4" strokeLinejoin="round" />
        <path d="M67 124 L80 136 L93 124 M80 136 V144" fill="none" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
        <rect x="94" y="132" width="10" height="8" rx="2" fill="var(--color-lime)" stroke="var(--color-ink)" strokeWidth="2" />
        {/* ears */}
        <path d="M52 74 L43 26 L75 56 Z" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" />
        <path d="M108 74 L117 26 L85 56 Z" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" />
        <path d="M56 66 L50 38 L70 55 Z" fill="#F8CDAC" />
        <path d="M104 66 L110 38 L90 55 Z" fill="#F8CDAC" />

        {/* cheek tufts */}
        <path d="M40 92 L18 102 L42 110 Z" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" />
        <path d="M120 92 L142 102 L118 110 Z" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" />

        {/* head */}
        <circle cx="80" cy="88" r="38" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="5" />

        {/* visor with eyes: happy = closed arcs, oops = flat, idle = dots */}
        <rect x="46" y="72" width="68" height="24" rx="12" fill="var(--color-ink)" />
        <path d="M53 77 H74" stroke="white" strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
        {mood === 'happy' ? (
          <g stroke="var(--color-cyan)" strokeWidth="3.6" strokeLinecap="round" fill="none">
            <path d="M60 86 q5 -6 10 0" />
            <path d="M90 86 q5 -6 10 0" />
          </g>
        ) : mood === 'oops' ? (
          <g stroke="var(--color-cyan)" strokeWidth="3.6" strokeLinecap="round" fill="none">
            <path d="M62 86 h8" />
            <path d="M90 86 h8" />
          </g>
        ) : (
          <g fill="var(--color-cyan)">
            <circle cx="64" cy="84" r="3.4" />
            <circle cx="96" cy="84" r="3.4" />
          </g>
        )}

        {/* muzzle */}
        <path d="M74 104 L86 104 L80 111 Z" fill="var(--color-ink)" />
        {mood === 'happy' ? (
          <path d="M68 116 Q80 128 92 116" fill="none" stroke="var(--color-ink)" strokeWidth="3.6" strokeLinecap="round" />
        ) : mood === 'oops' ? (
          <path d="M70 120 Q80 114 90 120" fill="none" stroke="var(--color-ink)" strokeWidth="3.6" strokeLinecap="round" />
        ) : (
          <path d="M72 117 Q80 122 88 117" fill="none" stroke="var(--color-ink)" strokeWidth="3.4" strokeLinecap="round" />
        )}
      </g>
    </svg>
  )
}

/** Sprout, the little green lifter: the strength mascot for streaks and perfect runs. */
export function Sprout({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 150" className={cx('sprout', className)} role="img" aria-label="Sprout lifting a dumbbell" focusable="false">
      <ellipse cx="80" cy="143" rx="48" ry="4" fill="var(--color-ink)" opacity=".12" />
      <rect x="53" y="127" width="19" height="13" rx="5" fill="#b6ea7a" stroke="var(--color-ink)" strokeWidth="3.4" />
      <rect x="88" y="127" width="19" height="13" rx="5" fill="#b6ea7a" stroke="var(--color-ink)" strokeWidth="3.4" />
      <g className="sprout-body">
        <path d="M53 89 Q26 85 34 44 L45 40 Q43 72 62 73 M107 89 Q134 85 126 44 L115 40 Q117 72 98 73" fill="#8ecf4f" stroke="var(--color-ink)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="46" y="44" width="68" height="30" rx="12" fill="#8ecf4f" stroke="var(--color-ink)" strokeWidth="4.5" />
        <rect x="54" y="50" width="52" height="10" rx="5" fill="#b6ea7a" />
        <rect x="40" y="66" width="80" height="62" rx="18" fill="#8ecf4f" stroke="var(--color-ink)" strokeWidth="4.5" />
        <g fill="none" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round">
          <path d="M62 88 q5 -6 10 0" />
          <path d="M88 88 q5 -6 10 0" />
          <path d="M72 104 q8 8 16 0" />
        </g>
        <path d="M74 115 Q79 102 87 109 Q85 119 74 115 Z M74 115 L71 121" fill="#b6ea7a" stroke="var(--color-ink)" strokeWidth="2.4" strokeLinecap="round" />
      <g className="sprout-bar">
        <rect x="18" y="31" width="124" height="9" rx="4.5" fill="#c7ccd4" stroke="var(--color-ink)" strokeWidth="3.4" />
        <rect x="24" y="20" width="14" height="30" rx="5" fill="#9aa1ac" stroke="var(--color-ink)" strokeWidth="3.4" />
        <rect x="122" y="20" width="14" height="30" rx="5" fill="#9aa1ac" stroke="var(--color-ink)" strokeWidth="3.4" />
        <rect x="40" y="30" width="13" height="16" rx="6" fill="#b6ea7a" stroke="var(--color-ink)" strokeWidth="3" />
        <rect x="107" y="30" width="13" height="16" rx="6" fill="#b6ea7a" stroke="var(--color-ink)" strokeWidth="3" />
      </g>
      </g>
    </svg>
  )
}
