import { useId } from 'react'

// The Aethera crest: a stitched shield patch with curved wordmark, Kip the
// Cyber-Fox, an open book and an energy bolt. Everything is vector so the
// same file works at favicon size and printed size.

export function Crest({ className, wordmark = true }: { className?: string; wordmark?: boolean }) {
  const uid = useId().replace(/:/g, '')
  const topArc = `crest-top-${uid}`
  const bottomArc = `crest-bottom-${uid}`

  return (
    <svg viewBox="0 0 200 220" className={className} role="img" aria-label="Aethera Academy crest">
      <defs>
        <path id={topArc} d="M 38 60 A 200 200 0 0 1 162 60" fill="none" />
        <path id={bottomArc} d="M 56 179 A 190 190 0 0 0 144 179" fill="none" />
      </defs>

      <path
        d="M18 14 Q100 -4 182 14 L182 128 Q182 190 100 214 Q18 190 18 128 Z"
        fill="var(--color-card)"
        stroke="var(--color-ink)"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M30 27 Q100 11 170 27 L170 126 Q170 182 100 203 Q30 182 30 126 Z"
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="1.4"
        strokeDasharray="4 5"
        opacity="0.4"
      />

      {wordmark && (
        <>
          <text fontSize="15" fontWeight="800" letterSpacing="1.6" fill="var(--color-ink)" fontFamily="inherit">
            <textPath href={`#${topArc}`} startOffset="50%" textAnchor="middle">
              AETHERA
            </textPath>
          </text>
          <text fontSize="10.5" fontWeight="800" letterSpacing="0.6" fill="var(--color-ink)" fontFamily="inherit">
            <textPath href={`#${bottomArc}`} startOffset="50%" textAnchor="middle">
              ACADEMY
            </textPath>
          </text>
        </>
      )}

      {/* ears */}
      <path d="M78 100 L68 64 L100 87 Z" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M122 100 L132 64 L100 87 Z" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M82 94 L75 73 L94 86 Z" fill="#F8CDAC" />
      <path d="M118 94 L125 73 L106 86 Z" fill="#F8CDAC" />

      {/* cheek tuft (right only — the book occupies the left) */}
      <path d="M129 111 L147 121 L127 127 Z" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="4.5" strokeLinejoin="round" />

      {/* head */}
      <circle cx="100" cy="108" r="31" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="5" />

      {/* visor */}
      <rect x="66" y="96" width="68" height="24" rx="12" fill="var(--color-ink)" />
      <rect x="74" y="104" width="52" height="7" rx="3.5" fill="var(--color-cyan)" />
      <rect x="74" y="104" width="18" height="7" rx="3.5" fill="#FFFFFF" opacity="0.55" />

      {/* muzzle */}
      <path d="M95 128 L105 128 L100 134 Z" fill="var(--color-ink)" />
      <path d="M92 141 Q100 146 108 141" fill="none" stroke="var(--color-ink)" strokeWidth="3.2" strokeLinecap="round" />

      {/* open book */}
      <path d="M44 124 L62 118 L62 140 L44 146 Z" fill="#CFE0FC" stroke="var(--color-ink)" strokeWidth="4" strokeLinejoin="round" />
      <path d="M62 118 L80 124 L80 146 L62 140 Z" fill="var(--color-blue)" stroke="var(--color-ink)" strokeWidth="4" strokeLinejoin="round" />

      {/* energy bolt */}
      <path
        d="M138 102 L150 102 L143 120 L153 120 L136 150 L140 124 L131 124 Z"
        fill="var(--color-lime)"
        stroke="var(--color-ink)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function KipMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Kip the Cyber-Fox">
      <path d="M42 58 L33 20 L63 44 Z" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" />
      <path d="M78 58 L87 20 L57 44 Z" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" />
      <path d="M30 68 L11 78 L32 87 Z" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" />
      <path d="M90 68 L109 78 L88 87 Z" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="60" cy="66" r="32" fill="var(--color-clay)" stroke="var(--color-ink)" strokeWidth="5" />
      <rect x="32" y="53" width="56" height="22" rx="11" fill="var(--color-ink)" />
      <rect x="39" y="61" width="42" height="6" rx="3" fill="var(--color-cyan)" />
      <path d="M56 83 L64 83 L60 89 Z" fill="var(--color-ink)" />
    </svg>
  )
}

