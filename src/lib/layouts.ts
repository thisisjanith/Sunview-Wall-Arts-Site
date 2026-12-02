import type { Shape, Measure } from './types'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** Gap between canvases, in inches */
export const GAP = 1.5

/**
 * Real-world geometry (inches) of a panel arrangement.
 * `w`/`h` are either the overall size or the size of one panel, depending on `measure`.
 */
export function arrange(shape: Shape, measure: Measure, w: number, h: number, gap = GAP): { panels: Rect[]; W: number; H: number } {
  const row = (n: number, pw: number, ph: number) => ({
    panels: Array.from({ length: n }, (_, i) => ({ x: i * (pw + gap), y: 0, w: pw, h: ph })),
    W: n * pw + (n - 1) * gap,
    H: ph,
  })
  switch (shape) {
    case 'double':
      return measure === 'panel' ? row(2, w, h) : row(2, (w - gap) / 2, h)
    case 'triple':
      return measure === 'panel' ? row(3, w, h) : row(3, (w - 2 * gap) / 3, h)
    case 'grid4': {
      const pw = measure === 'panel' ? w : (w - gap) / 2
      const ph = measure === 'panel' ? h : (h - gap) / 2
      return {
        panels: [
          { x: 0, y: 0, w: pw, h: ph },
          { x: pw + gap, y: 0, w: pw, h: ph },
          { x: 0, y: ph + gap, w: pw, h: ph },
          { x: pw + gap, y: ph + gap, w: pw, h: ph },
        ],
        W: pw * 2 + gap,
        H: ph * 2 + gap,
      }
    }
    case 'five': {
      // Staggered: short outer panels, tallest in the middle
      const pw = measure === 'panel' ? w : (w - 4 * gap) / 5
      const H = measure === 'panel' ? h / 0.55 : h
      const heights = [0.55, 0.76, 1, 0.76, 0.55].map((f) => f * H)
      return {
        panels: heights.map((ph, i) => ({ x: i * (pw + gap), y: (H - ph) / 2, w: pw, h: ph })),
        W: pw * 5 + gap * 4,
        H,
      }
    }
    case 'stack3':
    case 'column4': {
      // Panels stacked one above the other
      const n = shape === 'stack3' ? 3 : 4
      const ph = measure === 'panel' ? h : (h - (n - 1) * gap) / n
      return {
        panels: Array.from({ length: n }, (_, i) => ({ x: 0, y: i * (ph + gap), w, h: ph })),
        W: w,
        H: n * ph + (n - 1) * gap,
      }
    }
    case 'grid9': {
      const pw = measure === 'panel' ? w : (w - 2 * gap) / 3
      const ph = measure === 'panel' ? h : (h - 2 * gap) / 3
      return {
        panels: Array.from({ length: 9 }, (_, i) => ({ x: (i % 3) * (pw + gap), y: Math.floor(i / 3) * (ph + gap), w: pw, h: ph })),
        W: pw * 3 + gap * 2,
        H: ph * 3 + gap * 2,
      }
    }
    default:
      return { panels: [{ x: 0, y: 0, w, h }], W: w, H: h }
  }
}

export const SHAPE_LABEL: Record<Shape, string> = {
  single: 'Single panel',
  double: 'Two panels',
  triple: 'Three panels',
  grid4: 'Four panels (2 × 2)',
  five: 'Five panels (staggered)',
  stack3: 'Three panels (stacked)',
  column4: 'Four panels (column)',
  grid9: 'Nine panels (3 × 3)',
}
