import { Brush, Circle, Download, Eraser, Minus, PaintBucket, Palette, Printer, Sparkles, Square, Trash2, Undo2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

import { COLORING_PAGES, coloringPageById } from '../academy/coloring'
import { useAcademy } from '../academy/store'
import { KipMascot } from '../components/KipMascot'
import { useSound } from '../components/SoundProvider'
import { Button, Chip, Patch, SectionTitle } from '../components/ui'
import {
  clearCanvas,
  createHistory,
  downsample,
  drawDataUrl,
  exportPng,
  floodFill,
  type CanvasHistory,
} from '../lib/canvas'
import { cx } from '../lib/cx'
import { usePrefersReducedMotion } from '../lib/motion'

// Art Studio: a real paint surface on this device. Colors come from the brand
// tokens, coloring pages are vector outlines, and a kept piece is a small
// compressed image in the local vault — never an upload.

const WIDTH = 1200
const HEIGHT = 900
const BRUSHES = [3, 6, 10, 16, 26]

type Tool = 'brush' | 'eraser' | 'fill' | 'stamp' | 'line' | 'circle' | 'square'
type StampKind = 'crest' | 'kip' | 'sprout' | 'leaf' | 'star' | 'brick'

const TOOLS: { id: Tool; label: string; icon: typeof Brush }[] = [
  { id: 'brush', label: 'Brush', icon: Brush },
  { id: 'eraser', label: 'Eraser', icon: Eraser },
  { id: 'fill', label: 'Fill', icon: PaintBucket },
  { id: 'stamp', label: 'Stamp', icon: Sparkles },
  { id: 'line', label: 'Line', icon: Minus },
  { id: 'circle', label: 'Circle', icon: Circle },
  { id: 'square', label: 'Square', icon: Square },
]

const STAMPS: { id: StampKind; label: string }[] = [
  { id: 'crest', label: 'Crest' },
  { id: 'kip', label: 'Kip' },
  { id: 'sprout', label: 'Sprout' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'star', label: 'Star' },
  { id: 'brick', label: 'Brick' },
]

const FALLBACK_COLORS = ['#b9ef52', '#35d8f0', '#4c8cf5', '#f2a878', '#f6a8b6', '#f6f2e7', '#15161a', '#ffffff', '#000000']

const PAPER_FALLBACK = '#f6f2e7'
const INK_FALLBACK = '#15161a'

function token(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  const value = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim()
  return value || fallback
}

interface Point {
  x: number
  y: number
}

function drawShape(
  ctx: CanvasRenderingContext2D,
  tool: Tool,
  from: Point,
  to: Point,
  color: string,
  width: number,
) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  if (tool === 'line') {
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
  } else if (tool === 'circle') {
    const cx = (from.x + to.x) / 2
    const cy = (from.y + to.y) / 2
    ctx.ellipse(cx, cy, Math.abs(to.x - from.x) / 2, Math.abs(to.y - from.y) / 2, 0, 0, Math.PI * 2)
  } else if (tool === 'square') {
    ctx.rect(Math.min(from.x, to.x), Math.min(from.y, to.y), Math.abs(to.x - from.x), Math.abs(to.y - from.y))
  }
  ctx.stroke()
  ctx.restore()
}

/** Stamps are drawn, not emoji: simple canvas paths in the current color. */
function drawStamp(ctx: CanvasRenderingContext2D, kind: StampKind, at: Point, color: string, paper: string, ink: string) {
  ctx.save()
  ctx.translate(at.x, at.y)
  ctx.strokeStyle = ink
  ctx.lineWidth = 7
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.fillStyle = color

  if (kind === 'star') {
    ctx.beginPath()
    for (let index = 0; index < 10; index += 1) {
      const radius = index % 2 === 0 ? 70 : 30
      const angle = (Math.PI / 5) * index - Math.PI / 2
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      if (index === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  } else if (kind === 'leaf') {
    ctx.beginPath()
    ctx.moveTo(0, -60)
    ctx.bezierCurveTo(70, -40, 70, 50, 0, 70)
    ctx.bezierCurveTo(-70, 50, -70, -40, 0, -60)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, -40)
    ctx.lineTo(0, 60)
    ctx.stroke()
  } else if (kind === 'brick') {
    ctx.beginPath()
    ctx.rect(-80, -45, 160, 90)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(-80, 0)
    ctx.lineTo(80, 0)
    ctx.moveTo(0, -45)
    ctx.lineTo(0, 0)
    ctx.moveTo(-40, 0)
    ctx.lineTo(-40, 45)
    ctx.moveTo(40, 0)
    ctx.lineTo(40, 45)
    ctx.stroke()
  } else if (kind === 'crest') {
    ctx.beginPath()
    ctx.moveTo(0, -80)
    ctx.lineTo(60, -55)
    ctx.bezierCurveTo(60, 20, 32, 60, 0, 82)
    ctx.bezierCurveTo(-32, 60, -60, 20, -60, -55)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, -40)
    ctx.lineTo(10, -14)
    ctx.lineTo(38, -12)
    ctx.lineTo(16, 4)
    ctx.lineTo(24, 30)
    ctx.lineTo(0, 15)
    ctx.lineTo(-24, 30)
    ctx.lineTo(-16, 4)
    ctx.lineTo(-38, -12)
    ctx.lineTo(-10, -14)
    ctx.closePath()
    ctx.fillStyle = paper
    ctx.fill()
    ctx.stroke()
  } else if (kind === 'kip') {
    ctx.beginPath()
    ctx.moveTo(-42, -30)
    ctx.lineTo(-58, -92)
    ctx.lineTo(-10, -52)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(42, -30)
    ctx.lineTo(58, -92)
    ctx.lineTo(10, -52)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, 62, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.rect(-44, -20, 88, 32)
    ctx.fillStyle = ink
    ctx.fill()
    ctx.strokeStyle = ink
    ctx.fillStyle = paper
    ctx.beginPath()
    ctx.arc(-22, -4, 6, 0, Math.PI * 2)
    ctx.arc(22, -4, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(-8, 18)
    ctx.lineTo(8, 18)
    ctx.lineTo(0, 30)
    ctx.closePath()
    ctx.fillStyle = ink
    ctx.fill()
  } else {
    // Sprout: a rounded body holding a bar.
    ctx.beginPath()
    ctx.roundRect(-52, -70, 104, 26, 12)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.roundRect(-60, -30, 120, 100, 22)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(-26, -2, 7, 0, Math.PI * 2)
    ctx.arc(26, -2, 7, 0, Math.PI * 2)
    ctx.fillStyle = ink
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(-118, 60)
    ctx.lineTo(118, 60)
    ctx.strokeStyle = ink
    ctx.lineWidth = 9
    ctx.stroke()
  }

  ctx.restore()
}

export function Art() {
  const { data, keepArtwork, removeArtwork } = useAcademy()
  const { play } = useSound()
  const reduced = usePrefersReducedMotion()

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const previewRef = useRef<HTMLCanvasElement | null>(null)
  const historyRef = useRef<CanvasHistory | null>(null)
  const drawing = useRef(false)
  const last = useRef<Point | null>(null)
  const shapeStart = useRef<Point | null>(null)

  const [colors, setColors] = useState<string[]>(FALLBACK_COLORS)
  const [color, setColor] = useState(FALLBACK_COLORS[2])
  const [tool, setTool] = useState<Tool>('brush')
  const [width, setWidth] = useState(BRUSHES[2])
  const [stamp, setStamp] = useState<StampKind>('star')
  const [outline, setOutline] = useState<string | null>(null)
  const [title, setTitle] = useState('My picture')
  const [status, setStatus] = useState('')
  const [undoDepth, setUndoDepth] = useState(0)
  // Deleting a kept picture is two taps: the first asks, the second removes.
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const paper = useMemo(() => token('paper', PAPER_FALLBACK), [])
  const ink = useMemo(() => token('ink', INK_FALLBACK), [])

  // Set the surface up once, then keep the palette in step with the tokens.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    historyRef.current = createHistory(canvas, 12)
    clearCanvas(canvas, token('paper', PAPER_FALLBACK))

    const style = getComputedStyle(document.documentElement)
    const names = ['lime', 'cyan', 'blue', 'clay', 'berry', 'paper', 'ink']
    const read = names
      .map((name) => style.getPropertyValue(`--color-${name}`).trim())
      .filter((value) => value.length > 0)
    // The ink token is the black; adding #000000 too would show two identical
    // dark swatches a child cannot tell apart.
    const palette = [...new Set([...read, '#ffffff'])]
    if (palette.length > 3) {
      setColors(palette)
      setColor(palette[2] ?? palette[0])
    }
  }, [])

  useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => setStatus(''), 2400)
    return () => clearTimeout(timer)
  }, [status])

  const pointFrom = (event: ReactPointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    }
  }

  const pushHistory = () => {
    historyRef.current?.push()
    setUndoDepth(historyRef.current?.depth ?? 0)
  }

  /** Paint a fresh sheet and, when asked, the locked outline on top of it. */
  const renderSheet = (pageId: string | null) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    clearCanvas(canvas, paper)
    const page = pageId ? coloringPageById(pageId) : undefined
    if (page) {
      ctx.save()
      // The coloring pages are authored in 1000 x 750; the surface is 1200 x 900.
      ctx.scale(canvas.width / 1000, canvas.height / 750)
      ctx.strokeStyle = ink
      ctx.lineWidth = 8
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      for (const path of page.paths) ctx.stroke(new Path2D(path))
      ctx.restore()
    }
    setOutline(pageId)
  }

  const paintOutline = (pageId: string | null) => {
    pushHistory()
    renderSheet(pageId)
    play('tap')
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = pointFrom(event)

    if (tool === 'fill') {
      pushHistory()
      if (floodFill(ctx, point.x, point.y, color, 44)) {
        play('tap')
      } else {
        // Nothing changed, so drop the snapshot rather than keep a no-op undo.
        void historyRef.current?.undo().then(() => setUndoDepth(historyRef.current?.depth ?? 0))
      }
      return
    }

    if (tool === 'stamp') {
      pushHistory()
      drawStamp(ctx, stamp, point, color, paper, ink)
      play('tap')
      return
    }

    if (tool === 'brush' || tool === 'eraser') {
      pushHistory()
      drawing.current = true
      last.current = point
      ctx.strokeStyle = tool === 'eraser' ? paper : color
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(point.x, point.y)
      ctx.lineTo(point.x + 0.1, point.y + 0.1)
      ctx.stroke()
      return
    }

    shapeStart.current = point
    const preview = previewRef.current?.getContext('2d')
    preview?.clearRect(0, 0, WIDTH, HEIGHT)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const point = pointFrom(event)

    if (drawing.current && last.current) {
      ctx.strokeStyle = tool === 'eraser' ? paper : color
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(last.current.x, last.current.y)
      ctx.lineTo(point.x, point.y)
      ctx.stroke()
      last.current = point
      return
    }

    if (shapeStart.current) {
      const previewCanvas = previewRef.current
      const preview = previewCanvas?.getContext('2d')
      if (previewCanvas && preview) {
        preview.clearRect(0, 0, WIDTH, HEIGHT)
        drawShape(preview, tool, shapeStart.current, point, color, width)
      }
    }
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return

    if (drawing.current) {
      drawing.current = false
      last.current = null
      return
    }

    if (shapeStart.current) {
      const point = pointFrom(event)
      pushHistory()
      drawShape(ctx, tool, shapeStart.current, point, color, width)
      shapeStart.current = null
      const preview = previewRef.current?.getContext('2d')
      preview?.clearRect(0, 0, WIDTH, HEIGHT)
    }
  }

  const undo = async () => {
    const restored = await historyRef.current?.undo()
    setUndoDepth(historyRef.current?.depth ?? 0)
    if (restored) play('tap')
  }

  const clear = () => {
    if (!canvasRef.current) return
    pushHistory()
    renderSheet(outline)
    play('tap')
  }

  const keep = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dataUrl = downsample(canvas, 640, 'image/webp', 0.78)
    if (!dataUrl) {
      setStatus('Could not keep this one. Try a smaller drawing.')
      return
    }
    keepArtwork({
      id: `art-${Date.now()}`,
      title: title.trim().slice(0, 40) || 'Untitled',
      dataUrl,
    })
    play('tap')
    setStatus('Kept in your gallery')
  }

  const reopen = async (dataUrl: string) => {
    const canvas = canvasRef.current
    if (!canvas) return
    pushHistory()
    await drawDataUrl(canvas, dataUrl)
    play('tap')
    setStatus('Opened from your gallery')
  }

  const download = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.href = exportPng(canvas)
    link.download = `${(title.trim() || 'aethera-art').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`
    link.click()
    play('print')
  }

  const print = () => {
    play('print')
    window.print()
  }

  const printedPage = outline ? coloringPageById(outline) : undefined

  return (
    <div className={cx('flex flex-col gap-5', outline && 'has-outline')}>
      <Patch className="no-print overflow-hidden p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap gap-2">
              <Chip tone="lime">Art studio</Chip>
              <Chip tone="paper">On this device</Chip>
            </div>
            <h1 className="mt-3 text-[32px] font-black leading-[0.95] tracking-[-0.035em] sm:text-[38px]">
              Paint it, stamp it,
              <br />
              keep it.
            </h1>
            <p className="mt-2 max-w-[520px] text-[13.5px] font-semibold leading-relaxed text-ink-soft">
              A real brush on a real canvas. Start from a coloring page or a blank sheet, use the six brand colors, and
              keep up to six pieces in your own gallery. Nothing is uploaded.
            </p>
          </div>
          <KipMascot mood="happy" className="w-[104px] shrink-0" />
        </div>
      </Patch>

      <div className="grid gap-4 lg:grid-cols-[1fr_248px]">
        <Patch className="art-raster overflow-hidden p-3 sm:p-4">
          <div
            className={cx(
              'relative mx-auto w-full overflow-hidden rounded-[16px] border-[2.5px] border-ink bg-white',
              !reduced && 'transition-shadow',
            )}
          >
            <canvas
              ref={canvasRef}
              width={WIDTH}
              height={HEIGHT}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              role="img"
              aria-label="Painting surface. Draw with the pointer, or choose the stamp tool and tap to place one."
              className="block h-auto w-full touch-none"
            />
            <canvas
              ref={previewRef}
              width={WIDTH}
              height={HEIGHT}
              aria-hidden
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
          </div>

          <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-semibold text-ink-faint">
              {tool === 'stamp'
                ? `Tap the canvas to place the ${STAMPS.find((item) => item.id === stamp)?.label.toLowerCase()} stamp.`
                : 'Pick a tool, a color and a size on the right.'}
              {outline ? ' Fill stops at the outline.' : ''}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="paper" onClick={() => void undo()} disabled={undoDepth === 0} aria-label="Undo last stroke">
                <Undo2 className="size-4" strokeWidth={3} />
                Undo
              </Button>
              <Button size="sm" variant="paper" onClick={clear} aria-label="Clear the canvas">
                <Trash2 className="size-4" strokeWidth={3} />
                Clear
              </Button>
            </div>
          </div>
        </Patch>

        <div className="no-print flex flex-col gap-4">
          <Patch flat className="p-4">
            <SectionTitle>Tools</SectionTitle>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {TOOLS.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTool(item.id)}
                    aria-pressed={tool === item.id}
                    aria-label={item.label}
                    className={cx(
                      'flex h-16 flex-col items-center justify-center gap-1 rounded-[12px] border-[2.5px] border-ink text-[10px] font-extrabold uppercase tracking-[0.06em]',
                      tool === item.id ? 'bg-ink text-paper shadow-[3px_3px_0_var(--color-ink)]' : 'bg-card hover:bg-paper',
                    )}
                  >
                    <Icon className="size-5" strokeWidth={2.6} />
                    {item.label}
                  </button>
                )
              })}
            </div>

            <p className="mt-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink-faint">Brush size</p>
            <div className="mt-1.5 flex items-center gap-1.5">
              {BRUSHES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setWidth(size)}
                  aria-pressed={width === size}
                  aria-label={`Brush size ${size}`}
                  className={cx(
                    'grid size-8 place-items-center rounded-[9px] border-2 border-ink',
                    width === size ? 'bg-lime' : 'bg-card hover:bg-paper',
                  )}
                >
                  <span className="block rounded-full bg-ink" style={{ width: Math.max(3, size / 2.2), height: Math.max(3, size / 2.2) }} />
                </button>
              ))}
            </div>

            <p className="mt-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink-faint">Stamp</p>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {STAMPS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStamp(item.id)}
                  aria-pressed={stamp === item.id}
                  className={cx(
                    'h-8 rounded-[9px] border-2 border-ink text-[10px] font-extrabold uppercase tracking-[0.05em]',
                    stamp === item.id ? 'bg-cyan' : 'bg-card hover:bg-paper',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </Patch>

          <Patch flat className="p-4">
            <SectionTitle right={<Palette className="size-3.5 text-ink-faint" strokeWidth={2.8} />}>Colors</SectionTitle>
            <div className="mt-2.5 grid grid-cols-5 gap-1.5">
              {colors.map((swatch, index) => (
                <button
                  key={`${swatch}-${index}`}
                  type="button"
                  onClick={() => {
                    setColor(swatch)
                    if (tool === 'eraser') setTool('brush')
                  }}
                  aria-pressed={color === swatch}
                  aria-label={`Color ${index + 1}`}
                  title={swatch}
                  className={cx(
                    'aspect-square rounded-[10px] border-[2.5px] border-ink',
                    color === swatch ? 'ring-[3px] ring-ink ring-offset-2 ring-offset-paper' : '',
                  )}
                  style={{ background: swatch }}
                />
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={40}
                aria-label="Artwork title"
                className="h-9 min-w-0 flex-1 rounded-[10px] border-[2.5px] border-ink bg-card px-2 text-[12.5px] font-semibold"
              />
              <Button size="sm" variant="lime" onClick={keep} aria-label="Keep this artwork">
                Keep
              </Button>
            </div>
            {status && <p className="mt-2 text-[11.5px] font-bold text-lime-deep">{status}</p>}
            <div className="mt-2.5 flex gap-2">
              <Button size="sm" variant="paper" className="flex-1" onClick={download} aria-label="Download as PNG">
                <Download className="size-3.5" strokeWidth={3} />
                PNG
              </Button>
              <Button size="sm" variant="paper" className="flex-1" onClick={print} aria-label="Print this artwork">
                <Printer className="size-3.5" strokeWidth={3} />
                Print
              </Button>
            </div>
          </Patch>
        </div>
      </div>

      <Patch flat className="no-print p-4">
        <SectionTitle
          right={
            <span className="text-[11px] font-bold text-ink-faint">
              {COLORING_PAGES.length} pages · prints as vector
            </span>
          }
        >
          Coloring page
        </SectionTitle>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => paintOutline(null)}
            aria-pressed={outline === null}
            className={cx(
              'h-9 rounded-[10px] border-[2.5px] border-ink px-3 text-[12px] font-extrabold',
              outline === null ? 'bg-ink text-paper' : 'bg-card hover:bg-paper',
            )}
          >
            Blank sheet
          </button>
          {COLORING_PAGES.map((page) => (
            <button
              key={page.id}
              type="button"
              onClick={() => paintOutline(page.id)}
              aria-pressed={outline === page.id}
              title={page.note}
              className={cx(
                'h-9 rounded-[10px] border-[2.5px] border-ink px-3 text-[12px] font-extrabold',
                outline === page.id ? 'bg-lime' : 'bg-card hover:bg-paper',
              )}
            >
              {page.title}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="max-w-[560px] text-[11px] font-semibold text-ink-faint">
            Loading a page starts you over on a fresh sheet; the outline is drawn into the picture so the fill tool cannot
            leak past it.
          </p>
          {printedPage && (
            <Button size="sm" variant="paper" onClick={print} aria-label={`Print ${printedPage.title} as a full-page outline`}>
              <Printer className="size-3.5" strokeWidth={3} />
              Print {printedPage.title}
            </Button>
          )}
        </div>
        <p className="mt-1.5 text-[11px] font-semibold text-ink-faint">
          Printing draws the same outline as a vector on a full US Letter page at Actual Size (100%); nothing is scaled
          down or softened, so the lines stay crisp and the white space stays open for colouring.
        </p>
      </Patch>

      <Patch flat className="no-print p-4">
        <SectionTitle
          right={
            <span className="text-[11px] font-bold text-ink-faint">{data.artworks.length} of 6 kept</span>
          }
        >
          Your gallery
        </SectionTitle>
        {data.artworks.length === 0 ? (
          <p className="mt-2 text-[12.5px] font-semibold text-ink-faint">
            Nothing kept yet. Draw something and press Keep — it stays on this device.
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {data.artworks.map((artwork) => (
              <div key={artwork.id} className="overflow-hidden rounded-[12px] border-[2.5px] border-ink bg-paper">
                <button
                  type="button"
                  onClick={() => void reopen(artwork.dataUrl)}
                  aria-label={`Open ${artwork.title}`}
                  className="block w-full"
                >
                  <img src={artwork.dataUrl} alt={artwork.title} className="aspect-[4/3] w-full object-cover" />
                </button>
                <div className="flex items-center justify-between gap-1 border-t-2 border-ink px-1.5 py-1">
                  <span className="truncate text-[10px] font-extrabold">{artwork.title}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmDelete === artwork.id) {
                        removeArtwork(artwork.id)
                        setConfirmDelete(null)
                        return
                      }
                      setConfirmDelete(artwork.id)
                      window.setTimeout(
                        () => setConfirmDelete((id) => (id === artwork.id ? null : id)),
                        4000,
                      )
                    }}
                    aria-label={
                      confirmDelete === artwork.id
                        ? `Confirm delete ${artwork.title}`
                        : `Delete ${artwork.title}`
                    }
                    className={cx(
                      'grid size-6 shrink-0 place-items-center rounded-[6px] border-2 border-ink',
                      confirmDelete === artwork.id ? 'bg-berry' : 'bg-card hover:bg-berry',
                    )}
                  >
                    <X className="size-3" strokeWidth={3} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Patch>

      {printedPage && (
        <div className="print-only coloring-print">
          <div className="flex items-baseline justify-between gap-3 border-b-2 border-black pb-1.5">
            <p className="text-[11px] font-black uppercase tracking-[0.14em]">Aethera Academy · Art studio</p>
            <p className="text-[9px] font-bold uppercase tracking-[0.1em]">US Letter · Actual Size (100%)</p>
          </div>
          <h2 className="mt-2 text-[18px] font-black leading-none">{printedPage.title}</h2>
          <p className="mt-1 text-[10px] font-semibold">{printedPage.note}</p>
          <svg
            viewBox="0 0 1000 750"
            className="coloring-print-sheet mt-2 w-full"
            role="img"
            aria-label={`Coloring outline: ${printedPage.title}`}
          >
            {printedPage.paths.map((path, index) => (
              <path
                key={index}
                d={path}
                fill="none"
                stroke="#000"
                strokeWidth={7}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>
          <p className="mt-2 flex items-center gap-2 text-[9px] font-semibold">
            <span>Name</span>
            <span className="h-[1px] flex-1 border-b border-black" aria-hidden />
            <span>Colored by</span>
            <span className="h-[1px] flex-1 border-b border-black" aria-hidden />
          </p>
        </div>
      )}

      <div className="print-only art-print">
        <p className="text-[14px] font-black uppercase tracking-[0.12em]">Aethera Academy · Art studio</p>
        <p className="text-[12px] font-semibold">{title}</p>
        <p className="mb-2 text-[9px] font-semibold">
          US Letter · print at Actual Size (100%) · vector source stays sharp at any paper size
        </p>
      </div>
    </div>
  )
}
