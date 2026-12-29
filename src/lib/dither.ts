/**
 * Shared 1-bit dither pass.
 *
 * Every illustration on the site draws into a low-resolution luminance field
 * instead of painting pixels directly, then this module thresholds that field
 * against an ordered (Bayer) matrix and paints it as chunky square dots. One
 * pass for all of them is the point: it is what makes a neural network, a chip
 * floor plan and a loss curve look like they came from the same engraving.
 */

/**
 * 8x8 ordered threshold matrix. The classic recursive Bayer construction: the
 * values are spread so that neighbouring cells never cross their thresholds at
 * the same time, which is what produces an even stipple instead of blotches.
 */
const BAYER8 = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
  14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
  61, 29, 53, 21,
];

/** Threshold for a cell, in (0, 1). */
export function bayer(x: number, y: number): number {
  return (BAYER8[(y & 7) * 8 + (x & 7)] + 0.5) / 64;
}

/** Ink choice per cell. Two inks only — that is what keeps it 1-bit. */
export const INK_LIGHT = 0;
export const INK_ACCENT = 1;

export type Field = {
  cols: number;
  rows: number;
  /** Size of one dot cell in CSS pixels. Larger reads coarser and older. */
  cell: number;
  /** Brightness per cell, 0 (empty) to 1 (solid). */
  lum: Float32Array;
  /** Which ink a lit cell uses. */
  ink: Uint8Array;
};

export function createField(
  widthCss: number,
  heightCss: number,
  cell: number,
): Field {
  const cols = Math.max(1, Math.floor(widthCss / cell));
  const rows = Math.max(1, Math.floor(heightCss / cell));
  return {
    cols,
    rows,
    cell,
    lum: new Float32Array(cols * rows),
    ink: new Uint8Array(cols * rows),
  };
}

export function clearField(f: Field): void {
  f.lum.fill(0);
  f.ink.fill(INK_LIGHT);
}

/** Brightest value wins, so overlapping shapes do not darken each other. */
export function plot(f: Field, x: number, y: number, v: number, ink = INK_LIGHT): void {
  if (x < 0 || y < 0 || x >= f.cols || y >= f.rows) return;
  const i = (y | 0) * f.cols + (x | 0);
  if (v > f.lum[i]) {
    f.lum[i] = v;
    f.ink[i] = ink;
  } else if (ink === INK_ACCENT && v > 0.02) {
    // Accent always claims the cell: it is the one colour on the page and
    // losing it to a slightly brighter grey would read as a glitch.
    f.ink[i] = ink;
  }
}

/** Filled rectangle in cell space, with soft falloff at the edges. */
export function rect(
  f: Field,
  x0: number,
  y0: number,
  w: number,
  h: number,
  v: number,
  ink = INK_LIGHT,
): void {
  for (let y = Math.floor(y0); y < y0 + h; y++) {
    for (let x = Math.floor(x0); x < x0 + w; x++) {
      plot(f, x, y, v, ink);
    }
  }
}

/** Radial blob, the building block for nodes, grains and craters. */
export function blob(
  f: Field,
  cx: number,
  cy: number,
  r: number,
  v: number,
  ink = INK_LIGHT,
): void {
  const r2 = r * r;
  for (let y = Math.floor(cy - r); y <= cy + r; y++) {
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      plot(f, x, y, v * (1 - Math.sqrt(d2) / r) ** 0.6, ink);
    }
  }
}

/** Straight line in cell space (Bresenham-ish, floating step). */
export function line(
  f: Field,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  v: number,
  ink = INK_LIGHT,
): void {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    plot(f, Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), v, ink);
  }
}

export type Inks = { light: string; accent: string };

/**
 * Threshold and paint. Two Path2D batches and two fills per frame regardless of
 * how many cells are lit — an earlier version of the hero canvas issued one
 * fill per dot and cost us the frame budget.
 */
export function paint(
  ctx: CanvasRenderingContext2D,
  f: Field,
  inks: Inks,
  dotScale = 0.78,
): void {
  const { cols, rows, cell, lum, ink } = f;
  ctx.clearRect(0, 0, cols * cell, rows * cell);

  const light = new Path2D();
  const accent = new Path2D();
  const size = cell * dotScale;
  const pad = (cell - size) / 2;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const v = lum[i];
      if (v <= 0) continue;
      if (v < bayer(x, y)) continue;
      const path = ink[i] === INK_ACCENT ? accent : light;
      path.rect(x * cell + pad, y * cell + pad, size, size);
    }
  }

  ctx.fillStyle = inks.light;
  ctx.fill(light);
  ctx.fillStyle = inks.accent;
  ctx.fill(accent);
}

/** Device-pixel-correct sizing, returning the CSS size actually used. */
export function fit(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
): { width: number; height: number } {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.max(1, Math.round(r.width * dpr));
  canvas.height = Math.max(1, Math.round(r.height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { width: r.width, height: r.height };
}

/**
 * Dot size for a given figure width, chosen to keep the column count roughly
 * constant. Everything the figures draw is measured in cells, so a fixed dot
 * size would make the same drawing fill a narrow canvas and become a scatter
 * of specks on a wide one. Holding the grid steady instead means the artwork
 * keeps its proportions from a phone to a wide display, and only the dots get
 * coarser or finer. Rounded to whole pixels so the grid stays crisp.
 */
export function cellFor(widthCss: number, targetCols = 200): number {
  return Math.max(3, Math.min(8, Math.round(widthCss / targetCols)));
}

export function prefersReducedMotion(): boolean {
  return (
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export type LoopHandle = { stop: () => void };

/**
 * Capped, visibility-aware animation loop. Dithered output has no smooth
 * gradients to begin with, so 30fps looks identical to 60 and costs half.
 */
export function loop(
  target: HTMLElement,
  frame: (t: number) => void,
  fps = 30,
): LoopHandle {
  let raf = 0;
  let last = 0;
  let visible = true;
  const step = 1000 / fps;

  const tick = (t: number) => {
    raf = requestAnimationFrame(tick);
    if (!visible || t - last < step) return;
    last = t;
    frame(t);
  };

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
    },
    { rootMargin: '120px' },
  );
  io.observe(target);

  frame(0);
  if (!prefersReducedMotion()) raf = requestAnimationFrame(tick);

  return {
    stop() {
      cancelAnimationFrame(raf);
      io.disconnect();
    },
  };
}
