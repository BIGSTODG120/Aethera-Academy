// Single-stroke school handwriting forms in a 100 x 100 box.
//
// Every path is stroked, never filled, and is drawn the way a child is taught
// to write the letter: one continuous stroke where possible, a second path
// where the form needs a lift (the dot of i or j, the bar of t, the cross of x).
// The trace page samples these paths with getPointAtLength to score coverage.
//
// Geometry: cap height 18, x-height 46, baseline 82, descender 94. Stems sit
// between x=30 and x=70 so every letter sits on the same center line, and round
// forms are true ellipses rather than guessed arcs.

export interface Glyph {
  char: string
  /** Stroked path data, in drawing order. */
  paths: string[]
  /** Where the pencil starts, for the start dot. */
  start: { x: number; y: number }
  /** Every digit's start, for multi-digit numbers. */
  starts?: { x: number; y: number }[]
  /** Extra guide strokes drawn lighter behind the model. */
  guides?: string[]
  /** Optional advance hint for the letter strip. */
  advance?: number
}

export const GLYPH_METRICS = {
  capHeight: 18,
  xHeight: 46,
  baseline: 82,
  descender: 94,
} as const

const UPPER: Glyph[] = [
  { char: 'A', paths: ['M50 18 L26 82', 'M50 18 L74 82', 'M34 60 H66'], start: { x: 50, y: 18 } },
  {
    char: 'B',
    paths: ['M34 18 V82', 'M34 18 H56 C71 18 71 46 56 46 H34', 'M34 46 H58 C75 46 75 82 58 82 H34'],
    start: { x: 34, y: 18 },
  },
  {
    char: 'C',
    paths: ['M74 30 C66 20 55 16 45 19 C31 24 24 41 25 53 C26 69 35 82 50 82 C60 82 68 78 74 70'],
    start: { x: 74, y: 30 },
  },
  { char: 'D', paths: ['M32 18 V82', 'M32 18 H50 C70 18 78 33 78 50 C78 67 70 82 50 82 H32'], start: { x: 32, y: 18 } },
  { char: 'E', paths: ['M72 18 H34 V82 H72', 'M34 50 H64'], start: { x: 72, y: 18 } },
  { char: 'F', paths: ['M72 18 H34 V82', 'M34 50 H64'], start: { x: 72, y: 18 } },
  {
    char: 'G',
    paths: ['M74 30 C66 20 55 16 45 19 C31 24 24 41 25 53 C26 69 35 82 50 82 C63 82 73 75 75 62 V54 H54'],
    start: { x: 74, y: 30 },
  },
  { char: 'H', paths: ['M32 18 V82', 'M70 18 V82', 'M32 50 H70'], start: { x: 32, y: 18 } },
  { char: 'I', paths: ['M50 18 V82', 'M36 18 H64', 'M36 82 H64'], start: { x: 50, y: 18 } },
  { char: 'J', paths: ['M66 18 V58 C66 73 59 82 47 82 C37 82 31 75 30 67'], start: { x: 66, y: 18 } },
  { char: 'K', paths: ['M34 18 V82', 'M74 18 L34 56', 'M48 43 L76 82'], start: { x: 34, y: 18 } },
  { char: 'L', paths: ['M34 18 V82 H74'], start: { x: 34, y: 18 } },
  { char: 'M', paths: ['M28 82 V18 L50 60 L72 18 V82'], start: { x: 28, y: 82 } },
  { char: 'N', paths: ['M30 82 V18 L70 82 V18'], start: { x: 30, y: 82 } },
  {
    char: 'O',
    paths: ['M50 18 C34.5 18 22 32.3 22 50 C22 67.7 34.5 82 50 82 C65.5 82 78 67.7 78 50 C78 32.3 65.5 18 50 18'],
    start: { x: 50, y: 18 },
  },
  { char: 'P', paths: ['M34 18 V82', 'M34 18 H55 C70 18 70 48 55 48 H34'], start: { x: 34, y: 18 } },
  {
    char: 'Q',
    paths: [
      'M50 18 C34.5 18 22 32.3 22 50 C22 67.7 34.5 82 50 82 C65.5 82 78 67.7 78 50 C78 32.3 65.5 18 50 18',
      'M61 61 L80 84',
    ],
    start: { x: 50, y: 18 },
  },
  {
    char: 'R',
    paths: ['M34 18 V82', 'M34 18 H55 C70 18 70 48 55 48 H34', 'M53 48 L76 82'],
    start: { x: 34, y: 18 },
  },
  {
    char: 'S',
    paths: ['M73 29 C67 19 56 15 46 18 C34 21 29 31 33 39 C37 47 50 47 58 51 C70 57 72 69 63 77 C53 86 38 84 27 73'],
    start: { x: 73, y: 29 },
  },
  { char: 'T', paths: ['M22 18 H78', 'M50 18 V82'], start: { x: 22, y: 18 } },
  { char: 'U', paths: ['M30 18 V58 C30 74 39 82 50 82 C61 82 70 74 70 58 V18'], start: { x: 30, y: 18 } },
  { char: 'V', paths: ['M24 18 L50 82 L76 18'], start: { x: 24, y: 18 } },
  { char: 'W', paths: ['M20 18 L32 82 L50 44 L68 82 L80 18'], start: { x: 20, y: 18 } },
  { char: 'X', paths: ['M28 18 L72 82', 'M72 18 L28 82'], start: { x: 28, y: 18 } },
  { char: 'Y', paths: ['M26 18 L50 52 L74 18', 'M50 52 V82'], start: { x: 26, y: 18 } },
  { char: 'Z', paths: ['M26 18 H74 L26 82 H74'], start: { x: 26, y: 18 } },
]

const LOWER: Glyph[] = [
  {
    char: 'a',
    paths: ['M64 46 V82', 'M64 64 C64 53 58 46 49 46 C39 46 32 54 32 64 C32 74 39 82 49 82 C58 82 64 75 64 64'],
    start: { x: 64, y: 46 },
  },
  {
    char: 'b',
    paths: ['M34 18 V82', 'M34 64 C34 53 40 46 49 46 C59 46 66 53 66 64 C66 75 59 82 49 82 C40 82 34 75 34 64'],
    start: { x: 34, y: 18 },
  },
  {
    char: 'c',
    paths: ['M67 53 C63 48 57 46 50 46 C40 46 33 54 33 64 C33 74 40 82 50 82 C57 82 63 80 67 75'],
    start: { x: 67, y: 53 },
  },
  {
    char: 'd',
    paths: ['M66 18 V82', 'M66 64 C66 53 60 46 51 46 C41 46 34 53 34 64 C34 75 41 82 51 82 C60 82 66 75 66 64'],
    start: { x: 66, y: 18 },
  },
  {
    char: 'e',
    paths: ['M33 64 H67 C67 53 61 46 50 46 C40 46 33 54 33 64 C33 74 40 82 50 82 C57 82 63 79 67 74'],
    start: { x: 33, y: 64 },
  },
  { char: 'f', paths: ['M57 18 C51 18 47 22 47 31 V82', 'M34 46 H63'], start: { x: 57, y: 18 } },
  {
    char: 'g',
    paths: ['M66 46 V84 C66 91 60 94 53 94', 'M66 64 C66 53 60 46 51 46 C41 46 34 53 34 64 C34 75 41 82 51 82 C60 82 66 75 66 64'],
    start: { x: 66, y: 46 },
  },
  { char: 'h', paths: ['M34 18 V82', 'M34 64 C34 53 41 46 50 46 C59 46 66 53 66 64 V82'], start: { x: 34, y: 18 } },
  { char: 'i', paths: ['M50 46 V82', 'M50 32 V33'], start: { x: 50, y: 46 } },
  { char: 'j', paths: ['M54 46 V86 C54 91 49 94 44 94', 'M54 32 V33'], start: { x: 54, y: 46 } },
  { char: 'k', paths: ['M34 18 V82', 'M64 46 L34 68', 'M46 58 L66 82'], start: { x: 34, y: 18 } },
  { char: 'l', paths: ['M50 18 V82'], start: { x: 50, y: 18 } },
  {
    char: 'm',
    paths: [
      'M28 46 V82',
      'M28 62 C28 51 34 46 41 46 C48 46 52 51 52 62 V82',
      'M52 62 C52 51 58 46 65 46 C72 46 72 51 72 62 V82',
    ],
    start: { x: 28, y: 46 },
  },
  { char: 'n', paths: ['M32 46 V82', 'M32 62 C32 51 39 46 47 46 C56 46 62 52 62 62 V82'], start: { x: 32, y: 46 } },
  {
    char: 'o',
    paths: ['M50 46 C40 46 32 54 32 64 C32 74 40 82 50 82 C60 82 68 74 68 64 C68 54 60 46 50 46'],
    start: { x: 50, y: 46 },
  },
  {
    char: 'p',
    paths: ['M32 46 V94', 'M32 64 C32 53 38 46 47 46 C57 46 64 53 64 64 C64 75 57 82 47 82 C38 82 32 75 32 64'],
    start: { x: 32, y: 46 },
  },
  {
    char: 'q',
    paths: ['M68 46 V94', 'M68 64 C68 53 62 46 53 46 C43 46 36 53 36 64 C36 75 43 82 53 82 C62 82 68 75 68 64'],
    start: { x: 68, y: 46 },
  },
  { char: 'r', paths: ['M36 46 V82', 'M36 61 C36 51 42 46 50 46 C55 46 60 47 63 50'], start: { x: 36, y: 46 } },
  {
    char: 's',
    paths: ['M64 52 C60 47 54 45 48 46 C41 47 37 51 38 56 C39 62 46 62 51 64 C58 66 62 70 61 75 C60 80 54 83 47 82 C41 81 37 79 33 75'],
    start: { x: 64, y: 52 },
  },
  { char: 't', paths: ['M46 22 V74 C46 80 50 82 56 82', 'M34 46 H62'], start: { x: 46, y: 22 } },
  { char: 'u', paths: ['M32 46 V66 C32 76 39 82 47 82 C55 82 62 76 62 66', 'M62 46 V82'], start: { x: 32, y: 46 } },
  { char: 'v', paths: ['M30 46 L50 82 L70 46'], start: { x: 30, y: 46 } },
  { char: 'w', paths: ['M26 46 L36 82 L50 58 L64 82 L74 46'], start: { x: 26, y: 46 } },
  { char: 'x', paths: ['M32 46 L68 82', 'M68 46 L32 82'], start: { x: 32, y: 46 } },
  { char: 'y', paths: ['M32 46 L50 79', 'M68 46 C62 62 55 78 46 94'], start: { x: 32, y: 46 } },
  { char: 'z', paths: ['M32 46 H68 L32 82 H68'], start: { x: 32, y: 46 } },
]

// Digits use the forms a child is taught, never a mirrored one: every bowl of a
// 2, 3, 5, 6, 8 and 9 curves to the right of the stroke, and the 2 has a round
// head instead of a flat one.
const DIGITS: Glyph[] = [
  {
    char: '0',
    paths: ['M50 18 C36 18 26 32 26 50 C26 68 36 82 50 82 C64 82 74 68 74 50 C74 32 64 18 50 18'],
    start: { x: 50, y: 18 },
  },
  { char: '1', paths: ['M37 30 L50 18 V82', 'M34 82 H66'], start: { x: 37, y: 30 } },
  {
    char: '2',
    paths: ['M28 36 C28 23 39 16 51 18 C63 20 72 28 72 38 C72 47 66 54 58 60 L26 82 H74'],
    start: { x: 28, y: 36 },
  },
  {
    char: '3',
    paths: ['M29 30 C35 20 46 16 55 19 C66 23 68 34 61 42 C57 46 52 49 48 49 C54 49 61 52 64 58 C69 68 62 80 50 82 C40 83 32 79 27 72'],
    start: { x: 29, y: 30 },
  },
  { char: '4', paths: ['M64 18 L26 62 H74', 'M64 18 V82'], start: { x: 64, y: 18 } },
  {
    char: '5',
    paths: ['M70 18 H36 V44 H50 C64 44 72 52 72 62 C72 74 62 82 50 82 C40 82 32 78 28 72'],
    start: { x: 70, y: 18 },
  },
  {
    char: '6',
    paths: ['M64 20 C48 28 36 42 36 58 C36 72 42 82 52 82 C62 82 70 74 70 64 C70 54 62 46 52 46 C43 46 36 53 36 62'],
    start: { x: 64, y: 20 },
  },
  { char: '7', paths: ['M28 18 H72 L44 82'], start: { x: 28, y: 18 } },
  {
    char: '8',
    paths: [
      'M50 18 C62 18 68 24 68 32 C68 41 61 47 50 47 C39 47 32 41 32 32 C32 24 38 18 50 18',
      'M50 47 C63 47 71 55 71 64 C71 75 62 82 50 82 C38 82 29 75 29 64 C29 55 37 47 50 47',
    ],
    start: { x: 50, y: 18 },
  },
  {
    char: '9',
    paths: [
      'M68 38 C68 25 61 18 50 18 C39 18 31 25 31 35 C31 44 39 50 50 50 C61 50 68 44 68 36',
      'M68 38 C68 55 62 70 54 82',
    ],
    start: { x: 68, y: 38 },
  },
]

const ALL = [...UPPER, ...LOWER, ...DIGITS]
const DIGIT_BY_CHAR = new Map(DIGITS.map((glyph) => [glyph.char, glyph]))

function formatNumber(value: number): string {
  const rounded = Math.round(value * 100) / 100
  return String(Object.is(rounded, -0) ? 0 : rounded)
}

/** Move and scale an absolute path so a digit can sit in a number. */
function scalePath(path: string, factor: number, dx: number, dy: number): string {
  return path.replace(/([MLCHVZ])([^MLCHVZ]*)/g, (_, command: string, body: string) => {
    if (command === 'Z') return 'Z'
    const values = (body.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
    if (!values.length) return command
    if (command === 'H') return `H${formatNumber(values[0] * factor + dx)}`
    if (command === 'V') return `V${formatNumber(values[0] * factor + dy)}`
    const pairs: string[] = []
    for (let index = 0; index + 1 < values.length; index += 2) {
      pairs.push(`${formatNumber(values[index] * factor + dx)} ${formatNumber(values[index + 1] * factor + dy)}`)
    }
    return `${command}${pairs.join(' ')}`
  })
}

/**
 * 10–100 are composed from the same single-stroke digits, side by side, so the
 * model, the start dots, the scorer and the print sheet all stay vector paths.
 * Two and three-digit numbers both use 92 units, with a gap wider than the
 * 5.5-unit model stroke so neighbouring digits never merge.
 */
function composeNumber(value: number): Glyph {
  const chars = String(value).split('')
  const count = chars.length
  const gap = 10
  const factor = Math.min(0.86, (92 - gap * (count - 1)) / (48 * count))
  const total = count * 48 * factor + (count - 1) * gap
  const left = (100 - total) / 2
  const top = (100 - 64 * factor) / 2
  const paths: string[] = []
  const starts: { x: number; y: number }[] = []

  chars.forEach((char, index) => {
    const digit = DIGIT_BY_CHAR.get(char)
    if (!digit) return
    const slotLeft = left + index * (48 * factor + gap)
    const dx = slotLeft - 26 * factor
    const dy = top - 18 * factor
    for (const path of digit.paths) paths.push(scalePath(path, factor, dx, dy))
    starts.push({
      x: slotLeft + (digit.start.x - 26) * factor,
      y: top + (digit.start.y - 18) * factor,
    })
  })

  return { char: String(value), paths, start: starts[0]!, starts }
}

/** 10 through 100 inclusive, each laid out from the digits above. */
export const NUMBER_LIST: string[] = Array.from({ length: 91 }, (_, index) => String(index + 10))
const NUMBERS: Glyph[] = NUMBER_LIST.map((char) => composeNumber(Number(char)))

export const GLYPHS: Record<string, Glyph> = Object.fromEntries(
  [...ALL, ...NUMBERS].map((glyph) => [glyph.char, glyph]),
)

/** Capitals, then lowercase, then digits — the order a child learns them. */
export const GLYPH_LIST: string[] = ALL.map((glyph) => glyph.char)

export const GLYPH_SETS = [
  { id: 'capitals', label: 'Capitals', chars: UPPER.map((glyph) => glyph.char) },
  { id: 'lowercase', label: 'Lowercase', chars: LOWER.map((glyph) => glyph.char) },
  { id: 'digits', label: 'Digits', chars: DIGITS.map((glyph) => glyph.char) },
  { id: 'numbers', label: 'Numbers', chars: NUMBER_LIST },
] as const

export type GlyphSetId = (typeof GLYPH_SETS)[number]['id']

export function glyphFor(char: string): Glyph | undefined {
  return GLYPHS[char]
}
