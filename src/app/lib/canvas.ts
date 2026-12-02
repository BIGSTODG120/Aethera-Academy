// Framework-free canvas helpers for the Art Studio. Nothing here imports React,
// so the drawing, filling and snapshot rules stay testable and reusable.

export interface RGB {
  r: number
  g: number
  b: number
  a: number
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)))
}

/** Accepts #rgb, #rrggbb, #rrggbbaa, rgb() and rgba(). Null when unreadable. */
export function parseColor(input: string): RGB | null {
  const value = input.trim().toLowerCase()

  if (value.startsWith('#')) {
    const hex = value.slice(1)
    if (hex.length === 3 || hex.length === 4) {
      const [r, g, b, a] = hex.split('').map((char) => Number.parseInt(`${char}${char}`, 16))
      if ([r, g, b].some((channel) => Number.isNaN(channel))) return null
      return { r, g, b, a: a === undefined ? 255 : a }
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = Number.parseInt(hex.slice(0, 2), 16)
      const g = Number.parseInt(hex.slice(2, 4), 16)
      const b = Number.parseInt(hex.slice(4, 6), 16)
      const a = hex.length === 8 ? Number.parseInt(hex.slice(6, 8), 16) : 255
      if ([r, g, b].some((channel) => Number.isNaN(channel))) return null
      return { r, g, b, a }
    }
    return null
  }

  const match = value.match(/^rgba?\(([^)]+)\)$/)
  if (!match) return null
  const parts = match[1].split(/[,/\s]+/).filter(Boolean).map(Number)
  if (parts.length < 3 || parts.slice(0, 3).some((channel) => Number.isNaN(channel))) return null
  const alpha = parts.length > 3 ? (parts[3] <= 1 ? parts[3] * 255 : parts[3]) : 255
  return { r: clampByte(parts[0]), g: clampByte(parts[1]), b: clampByte(parts[2]), a: clampByte(alpha) }
}

/** A real canvas at a fixed internal resolution, so exports never depend on CSS. */
export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

export function clearCanvas(canvas: HTMLCanvasElement, color = '#ffffff') {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.restore()
}

/**
 * Scanline flood fill with a colour tolerance, so anti-aliased outlines stop a
 * fill instead of leaking through a one-pixel gap. Returns false when the seed
 * is already the target colour (nothing to do).
 */
export function floodFill(
  ctx: CanvasRenderingContext2D,
  seedX: number,
  seedY: number,
  color: string,
  tolerance = 42,
): boolean {
  const { width, height } = ctx.canvas
  const x = Math.floor(seedX)
  const y = Math.floor(seedY)
  if (x < 0 || y < 0 || x >= width || y >= height) return false

  const fill = parseColor(color)
  if (!fill) return false

  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  const index = (px: number, py: number) => (py * width + px) * 4

  const start = index(x, y)
  const target = { r: data[start], g: data[start + 1], b: data[start + 2], a: data[start + 3] }

  // Already the fill colour: no work, and no pointless undo entry.
  if (
    Math.abs(target.r - fill.r) <= 2 &&
    Math.abs(target.g - fill.g) <= 2 &&
    Math.abs(target.b - fill.b) <= 2 &&
    Math.abs(target.a - fill.a) <= 2
  ) {
    return false
  }

  const matches = (px: number, py: number) => {
    const i = index(px, py)
    return (
      Math.abs(data[i] - target.r) <= tolerance &&
      Math.abs(data[i + 1] - target.g) <= tolerance &&
      Math.abs(data[i + 2] - target.b) <= tolerance &&
      Math.abs(data[i + 3] - target.a) <= tolerance
    )
  }

  const paint = (px: number, py: number) => {
    const i = index(px, py)
    data[i] = fill.r
    data[i + 1] = fill.g
    data[i + 2] = fill.b
    data[i + 3] = fill.a
  }

  // Iterative scanline fill: fill the run, then seed the rows above and below.
  const stack: [number, number][] = [[x, y]]
  while (stack.length) {
    const [cx, cy] = stack.pop()!
    if (!matches(cx, cy)) continue

    let left = cx
    while (left > 0 && matches(left - 1, cy)) left -= 1
    let right = cx
    while (right < width - 1 && matches(right + 1, cy)) right += 1

    for (let px = left; px <= right; px += 1) {
      paint(px, cy)
      if (cy > 0 && matches(px, cy - 1)) stack.push([px, cy - 1])
      if (cy < height - 1 && matches(px, cy + 1)) stack.push([px, cy + 1])
    }
  }

  ctx.putImageData(image, 0, 0)
  return true
}

export function exportPng(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png')
}

/**
 * Shrink to a maximum width and encode small enough for localStorage. The
 * paper wash is painted underneath so a transparent canvas does not export as
 * black, and WebP falls back to PNG on browsers that will not encode it.
 */
export function downsample(
  canvas: HTMLCanvasElement,
  maxWidth: number,
  mime: 'image/webp' | 'image/png' = 'image/webp',
  quality = 0.82,
): string {
  const scale = Math.min(1, maxWidth / canvas.width)
  const out = createCanvas(Math.max(1, Math.round(canvas.width * scale)), Math.max(1, Math.round(canvas.height * scale)))
  const ctx = out.getContext('2d')
  if (!ctx) return ''
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, out.width, out.height)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(canvas, 0, 0, out.width, out.height)

  const encoded = out.toDataURL(mime, quality)
  if (mime === 'image/webp' && !encoded.startsWith('data:image/webp')) {
    return out.toDataURL('image/png')
  }
  return encoded
}

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not load image'))
    image.src = url
  })
}

/** Replace a canvas with an image (used for undo and for reopening art). */
export async function drawDataUrl(canvas: HTMLCanvasElement, url: string): Promise<void> {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const image = await loadImage(url)
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  ctx.restore()
}

/**
 * Snapshot history. Snapshots are compressed data URLs rather than raw
 * ImageData: twelve full-resolution pixel buffers would cost ~50 MB, while
 * twelve PNG snapshots of line art stay well under a megabyte. PNG is
 * lossless, so undoing never degrades the drawing.
 */
export interface CanvasHistory {
  push: () => void
  undo: () => Promise<boolean>
  clear: () => void
  readonly depth: number
}

export function createHistory(canvas: HTMLCanvasElement, maxDepth = 12): CanvasHistory {
  const stack: string[] = []
  return {
    push() {
      try {
        stack.push(canvas.toDataURL('image/png'))
        if (stack.length > maxDepth) stack.shift()
      } catch {
        // A tainted or over-large canvas must not break drawing.
      }
    },
    async undo() {
      const previous = stack.pop()
      if (!previous) return false
      await drawDataUrl(canvas, previous)
      return true
    },
    clear() {
      stack.length = 0
    },
    get depth() {
      return stack.length
    },
  }
}
