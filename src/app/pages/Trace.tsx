import { Check, CornerDownRight, Eraser, Printer, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

import { GLYPH_LIST, GLYPH_METRICS, GLYPH_SETS, NUMBER_LIST, glyphFor, type GlyphSetId } from '../academy/glyphs'
import { useAcademy } from '../academy/store'
import { KipMascot } from '../components/KipMascot'
import { useSound } from '../components/SoundProvider'
import { Button, Chip, Meter, Patch, SectionTitle } from '../components/ui'
import { cx } from '../lib/cx'
import { usePrefersReducedMotion } from '../lib/motion'

// On-screen tracing. The model letter is a real SVG path, so the page can
// sample it and score how much of the letter the child actually covered.
// Nothing here is timed and nothing penalises a wobbly stroke.

interface Point {
  x: number
  y: number
  /** True when the point landed close to the model path. */
  onPath: boolean
}

const TOLERANCE = 9
const REPS = 3
const SIZE = 100
const DECADES = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]

function nearestDistance(point: { x: number; y: number }, samples: { x: number; y: number }[]): number {
  let best = Number.POSITIVE_INFINITY
  for (const sample of samples) {
    const distance = Math.hypot(point.x - sample.x, point.y - sample.y)
    if (distance < best) best = distance
  }
  return best
}

/** Share of the model path covered by the drawn line, within tolerance. */
function scoreCoverage(drawn: { x: number; y: number }[], samples: { x: number; y: number }[]): number {
  if (!drawn.length || !samples.length) return 0
  let covered = 0
  for (const sample of samples) if (nearestDistance(sample, drawn) <= TOLERANCE) covered += 1
  return Math.round((covered / samples.length) * 100)
}

function starCount(accuracy: number): number {
  if (accuracy >= 90) return 3
  if (accuracy >= 75) return 2
  if (accuracy >= 55) return 1
  return 0
}

function emptyStrokes(): Point[][] {
  return []
}

export function Trace() {
  const { saveTrace } = useAcademy()
  const { play } = useSound()
  const reduced = usePrefersReducedMotion()

  const [setId, setSetId] = useState<GlyphSetId>('capitals')
  const [char, setChar] = useState('A')
  const [decade, setDecade] = useState(10)
  const [strokes, setStrokes] = useState<Point[][]>(emptyStrokes)
  const [samples, setSamples] = useState<{ x: number; y: number }[]>([])
  const [result, setResult] = useState<number | null>(null)
  const [reps, setReps] = useState(0)
  const [best, setBest] = useState(0)

  const svgRef = useRef<SVGSVGElement | null>(null)
  const strokesRef = useRef<Point[][]>(emptyStrokes())
  const pathRefs = useRef<(SVGPathElement | null)[]>([])
  const drawing = useRef(false)
  const saved = useRef<Set<string>>(new Set())

  const glyph = glyphFor(char) ?? glyphFor('A')!
  const activeSet = GLYPH_SETS.find((entry) => entry.id === setId) ?? GLYPH_SETS[0]
  const isNumber = setId === 'numbers'
  // A digit is not a letter, and the copy should never call it one.
  const noun = setId === 'digits' ? 'digit' : isNumber ? 'number' : 'letter'
  const visibleChars = isNumber
    ? NUMBER_LIST.filter((entry) =>
        decade === 100 ? entry === '100' : Number(entry) >= decade && Number(entry) < decade + 10,
      )
    : activeSet.chars
  // After three scored tries the surface becomes freehand practice.
  const scoringOff = reps >= REPS

  const resetSurface = useCallback(() => {
    strokesRef.current = emptyStrokes()
    setStrokes(emptyStrokes())
    setResult(null)
  }, [])

  // Sample the model path whenever the glyph changes, so scoring has geometry
  // to compare against without measuring DOM inside a pointer event.
  useEffect(() => {
    pathRefs.current = pathRefs.current.slice(0, glyph.paths.length)
    const collected: { x: number; y: number }[] = []
    for (const path of pathRefs.current) {
      if (!path) continue
      const length = path.getTotalLength()
      if (!length) continue
      const step = Math.max(2, length / 140)
      for (let distance = 0; distance <= length; distance += step) {
        const point = path.getPointAtLength(distance)
        collected.push({ x: point.x, y: point.y })
      }
    }
    setSamples(collected)
  }, [glyph, setId])

  function chooseGlyph(next: string) {
    if (next === char) return
    // A letter left mid-way still counts: the child did the reps.
    if (reps > 0 && !saved.current.has(`${setId}:${char}`)) {
      saveTrace({ letter: char, accuracy: best, reps })
      saved.current.add(`${setId}:${char}`)
    }
    setChar(next)
    if (setId === 'numbers') {
      const numeric = Number(next)
      setDecade(numeric === 100 ? 100 : Math.floor(numeric / 10) * 10)
    }
    setReps(0)
    setBest(0)
    resetSurface()
    play('tap')
  }

  function chooseSet(next: GlyphSetId) {
    const set = GLYPH_SETS.find((entry) => entry.id === next)
    if (!set) return
    setSetId(next)
    setReps(0)
    setBest(0)
    resetSurface()
    if (next === 'numbers') {
      const numeric = Number(char)
      setDecade(
        Number.isFinite(numeric) && numeric >= 10 && numeric <= 100
          ? numeric === 100
            ? 100
            : Math.floor(numeric / 10) * 10
          : 10,
      )
    }
    if (!set.chars.includes(char)) setChar(set.chars[0])
    play('tap')
  }

  function toLocal(event: React.PointerEvent<SVGSVGElement>): { x: number; y: number } | null {
    const surface = svgRef.current
    if (!surface) return null
    const rect = surface.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    const x = ((event.clientX - rect.left) / rect.width) * SIZE
    const y = ((event.clientY - rect.top) / rect.height) * SIZE
    return { x: Math.max(0, Math.min(SIZE, x)), y: Math.max(0, Math.min(SIZE, y)) }
  }

  function pushStroke(next: Point[][]) {
    strokesRef.current = next
    setStrokes(next)
  }

  function pointerDown(event: React.PointerEvent<SVGSVGElement>) {
    const point = toLocal(event)
    if (!point) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drawing.current = true
    // A letter starts over after a result; a checked number keeps its strokes
    // so a missed digit can be added without losing the rest.
    const base = result !== null && !isNumber ? emptyStrokes() : strokesRef.current
    if (result !== null) setResult(null)
    const onPath = scoringOff ? true : nearestDistance(point, samples) <= TOLERANCE
    pushStroke([...base, [{ ...point, onPath }]])
  }

  function pointerMove(event: React.PointerEvent<SVGSVGElement>) {
    if (!drawing.current) return
    const point = toLocal(event)
    if (!point) return
    const current = strokesRef.current
    const stroke = current[current.length - 1]
    if (!stroke) return
    const last = stroke[stroke.length - 1]
    if (Math.hypot(point.x - last.x, point.y - last.y) < 0.9) return
    const onPath = scoringOff ? true : nearestDistance(point, samples) <= TOLERANCE
    const next = [...current.slice(0, -1), [...stroke, { ...point, onPath }]]
    pushStroke(next)
  }

  function pointerUp(event: React.PointerEvent<SVGSVGElement>) {
    if (!drawing.current) return
    drawing.current = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (scoringOff) {
      play('tap')
      return
    }
    if (isNumber) {
      play('tap')
      return
    }
    commitScore(strokesRef.current.flat().map(({ x, y }) => ({ x, y })))
  }

  /** Numbers are checked as one attempt after every digit is traced. */
  function commitScore(drawn: { x: number; y: number }[]) {
    if (drawn.length < 4) return
    const accuracy = scoreCoverage(drawn, samples)
    setResult(accuracy)
    const nextReps = reps + 1
    setReps(nextReps)
    const nextBest = Math.max(best, accuracy)
    setBest(nextBest)
    play(accuracy >= 70 ? 'correct' : 'wrong')
    if (nextReps >= REPS) {
      play('level')
      if (!saved.current.has(`${setId}:${char}`)) {
        saveTrace({ letter: char, accuracy: nextBest, reps: REPS })
        saved.current.add(`${setId}:${char}`)
      }
    }
  }

  function checkNumber() {
    if (scoringOff || result !== null) return
    commitScore(strokesRef.current.flat().map(({ x, y }) => ({ x, y })))
  }

  const nextLetter = activeSet.chars[(activeSet.chars.indexOf(char) + 1) % activeSet.chars.length]
  const finished = reps >= REPS
  const stars = starCount(result ?? 0)

  return (
    <div className="flex flex-col gap-5">
      <Patch className="relative overflow-hidden p-0">
        <div className="grid items-center gap-4 p-6 sm:grid-cols-[1.5fr_0.5fr] sm:p-8">
          <div>
            <div className="flex flex-wrap gap-2">
              <Chip tone="lime">Trace lab</Chip>
              <Chip tone="paper">{GLYPH_LIST.length} glyphs</Chip>
              <Chip tone="paper">Numbers to 100</Chip>
              <Chip tone="paper">No timer</Chip>
            </div>
            <h1 className="mt-4 text-[32px] font-black leading-[0.95] tracking-[-0.035em] sm:text-[40px]">
              Trace it until
              <br />
              it is yours.
            </h1>
            <p className="mt-3 max-w-[460px] text-[13.5px] font-semibold leading-relaxed text-ink-soft">
              Follow the dots, lift the pencil where the stroke lifts, and watch the line turn green where it stays on
              the model. Three tries, then write it on your own. Nothing is timed and nothing is sent anywhere.
            </p>
          </div>
          <div className="flex items-end justify-center">
            <KipMascot mood="happy" className="w-[124px] drop-shadow-[3px_3px_0_rgba(21,22,26,0.12)]" />
          </div>
        </div>
      </Patch>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Patch flat className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SectionTitle>Trace the model</SectionTitle>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: REPS }, (_, index) => (
                <span
                  key={index}
                  aria-hidden
                  className={cx(
                    'size-2.5 rounded-full border-2 border-ink',
                    index < reps ? 'bg-lime' : 'bg-card',
                  )}
                />
              ))}
              <span className="ml-1 text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">
                {Math.min(reps, REPS)} of {REPS}
              </span>
            </div>
          </div>

          <div className="mt-3 flex justify-center">
            <div className="relative w-full max-w-[360px]">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${SIZE} ${SIZE}`}
                className="aspect-square w-full touch-none rounded-[18px] border-[2.5px] border-ink bg-paper"
                style={{ touchAction: 'none' }}
                role="application"
                aria-label={`Tracing surface for ${char}. Draw over the model ${noun}.`}
                onPointerDown={pointerDown}
                onPointerMove={pointerMove}
                onPointerUp={pointerUp}
                onPointerCancel={pointerUp}
              >
                {/* ruled guides */}
                <g stroke="var(--color-ink)" opacity={0.14} strokeWidth={0.7} strokeDasharray="2 3">
                  <line x1={6} y1={GLYPH_METRICS.capHeight} x2={94} y2={GLYPH_METRICS.capHeight} />
                  <line x1={6} y1={GLYPH_METRICS.xHeight} x2={94} y2={GLYPH_METRICS.xHeight} />
                  <line x1={6} y1={GLYPH_METRICS.baseline} x2={94} y2={GLYPH_METRICS.baseline} />
                  <line x1={6} y1={GLYPH_METRICS.descender} x2={94} y2={GLYPH_METRICS.descender} />
                </g>

                {/* the model */}
                <g opacity={scoringOff ? 0.22 : 0.3}>
                  {glyph.paths.map((path, index) => (
                    <path
                      key={`${char}-${index}`}
                      ref={(element) => {
                        pathRefs.current[index] = element
                      }}
                      d={path}
                      fill="none"
                      stroke="var(--color-ink)"
                      strokeWidth={5.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                </g>

                {/* one start dot per digit, so 10 and 100 show where each part begins */}
                {(glyph.starts ?? [glyph.start]).map((dot, index) => (
                  <circle
                    key={`${dot.x}-${dot.y}-${index}`}
                    cx={dot.x}
                    cy={dot.y}
                    r={index === 0 ? 2.6 : 2.2}
                    fill="var(--color-ink)"
                    opacity={index === 0 ? 1 : 0.7}
                    className={cx(index === 0 && !reduced && 'kip-blink')}
                  />
                ))}

                {/* drawn strokes: lime on the model, clay where it drifts */}
                <g strokeLinecap="round" strokeWidth={6}>
                  {strokes.map((stroke, strokeIndex) =>
                    stroke.slice(1).map((point, index) => {
                      const previous = stroke[index]
                      return (
                        <line
                          key={`${strokeIndex}-${index}`}
                          x1={previous.x}
                          y1={previous.y}
                          x2={point.x}
                          y2={point.y}
                          stroke={point.onPath ? 'var(--color-lime)' : 'var(--color-clay)'}
                        />
                      )
                    }),
                  )}
                </g>
              </svg>

              {result !== null && (
                <div
                  aria-live="polite"
                  className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-[12px] border-[2.5px] border-ink bg-card/95 px-3 py-2"
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                    {stars > 0 ? 'On the model' : 'Keep going'}
                  </span>
                  <span className="flex items-center gap-1.5 text-[15px] font-black tabular-nums">
                    <Sparkles className="size-4 text-lime-deep" strokeWidth={2.8} />
                    {result}%
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button size="sm" variant="paper" onClick={resetSurface} disabled={!strokes.length}>
              <Eraser className="size-4" strokeWidth={2.8} />
              Clear
            </Button>
            {isNumber && (
              <Button size="sm" variant="ink" onClick={checkNumber} disabled={!strokes.length || scoringOff || result !== null}>
                <Check className="size-4" strokeWidth={3} />
                Check my number
              </Button>
            )}
            <Button
              size="sm"
              variant={isNumber ? 'paper' : 'ink'}
              onClick={() => {
                resetSurface()
                if (finished) {
                  setReps(0)
                  setBest(0)
                }
              }}
            >
              {finished ? 'Trace again' : 'Try again'}
            </Button>
            <Button size="sm" variant="paper" onClick={() => chooseGlyph(nextLetter)}>
              <CornerDownRight className="size-4" strokeWidth={2.8} />
              Next {noun}
            </Button>
            <Link to="/worksheet" className="ml-auto">
              <Button size="sm" variant="ghost">
                <Printer className="size-4" strokeWidth={2.8} />
                Print a sheet
              </Button>
            </Link>
          </div>
          {isNumber && !finished && (
            <p className="mt-2 text-[11.5px] font-semibold text-ink-faint">
              Trace every digit, then tap Check my number. Missed one? Add it and check again; each check counts as a try.
            </p>
          )}
          {finished && (
            <p className="mt-2 text-[11.5px] font-semibold text-ink-faint">
              Three tries done. Tap the surface to keep practicing freehand, or move to the next {noun}.
            </p>
          )}
        </Patch>

        <div className="flex flex-col gap-3">
          <Patch flat className="p-4">
            <SectionTitle>{setId === 'digits' || isNumber ? 'Number set' : 'Letter set'}</SectionTitle>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {GLYPH_SETS.map((set) => (
                <button
                  key={set.id}
                  type="button"
                  onClick={() => chooseSet(set.id)}
                  aria-pressed={setId === set.id}
                  className={cx(
                    'h-10 rounded-[11px] border-[2.5px] border-ink text-[12px] font-extrabold',
                    setId === set.id ? 'bg-ink text-paper' : 'bg-card hover:bg-paper',
                  )}
                >
                  {set.label}
                </button>
              ))}
            </div>

            {isNumber && (
              <div className="mt-3">
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-faint">Ranges</p>
                <div className="mt-1.5 grid grid-cols-5 gap-1.5">
                  {DECADES.map((start) => (
                    <button
                      key={start}
                      type="button"
                      onClick={() => {
                        setDecade(start)
                        chooseGlyph(String(start))
                      }}
                      aria-pressed={decade === start}
                      aria-label={start === 100 ? 'Number 100' : `Numbers ${start} to ${start + 9}`}
                      className={cx(
                        'h-7 rounded-[8px] border-2 border-ink text-[10.5px] font-extrabold',
                        decade === start ? 'bg-cyan' : 'bg-card hover:bg-paper',
                      )}
                    >
                      {start === 100 ? '100' : `${start}–${start + 9}`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-3 grid grid-cols-7 gap-1.5">
              {visibleChars.map((entry) => {
                const isActive = entry === char
                const isDone = saved.current.has(`${setId}:${entry}`)
                return (
                  <button
                    key={entry}
                    type="button"
                    onClick={() => chooseGlyph(entry)}
                    aria-pressed={isActive}
                    aria-label={`Trace the ${noun} ${entry}`}
                    className={cx(
                      'grid h-9 place-items-center rounded-[9px] border-2 text-[13px] font-black',
                      isActive
                        ? 'border-ink bg-lime'
                        : isDone
                          ? 'border-ink bg-cyan/40 text-ink'
                          : 'border-ink/25 bg-card text-ink-soft hover:border-ink',
                    )}
                  >
                    {entry}
                  </button>
                )
              })}
            </div>

            <div className="mt-3 border-t-2 border-dashed border-ink/15 pt-3">
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-faint">Best this {noun}</p>
              <p className="mt-1 text-[26px] font-black leading-none tabular-nums">{best}%</p>
              <Meter value={best} tone="lime" className="mt-2" />
              <p className="mt-2 text-[11px] font-semibold leading-relaxed text-ink-faint">
                {reps === 0
                  ? 'Draw over the model to set your first score.'
                  : best >= 90
                    ? 'Three stars: that is a clean stroke.'
                    : best >= 75
                      ? 'Two stars. Slow down at the corners.'
                      : 'One star. Start at the dot and follow the stroke order.'}
              </p>
            </div>
          </Patch>

          <Patch flat className="p-4">
            <SectionTitle>How it scores</SectionTitle>
            <p className="mt-2 text-[12px] font-semibold leading-relaxed text-ink-soft">
              The page samples the model {noun} and measures how much of it your line covers within a small distance. A
              wide loop around the shape scores low; a stroke that follows the form scores high.
            </p>
            <p className="mt-2 text-[11px] font-semibold leading-relaxed text-ink-faint">
              Nothing is graded against other children, and no score is ever sent off this device.
            </p>
            <p className="mt-2 text-[11px] font-semibold leading-relaxed text-ink-faint">
              Printing a sheet? Choose US Letter and Actual Size (100%): the model is a vector path, so it stays sharp.
            </p>
          </Patch>
        </div>
      </div>
    </div>
  )
}
