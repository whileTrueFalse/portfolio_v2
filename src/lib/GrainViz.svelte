<script lang="ts">
  import { onMount } from 'svelte';
  import {
    cellFor,
    INK_ACCENT,
    blob,
    clearField,
    createField,
    fit,
    loop,
    paint,
    plot,
    rect,
    type Field,
  } from './dither';

  /**
   * Grain moving under a camera, with the detector's boxes snapping on inside
   * the inspection window. The two tabs are the failure case and the fix from
   * the grain work: under poor light a plain detector loses the darker,
   * lower-contrast grains, and augmenting for light and texture is what brings
   * them back. The missed grains here are genuinely the low-contrast ones —
   * the confidence each grain gets is computed from its own brightness.
   */

  export let active: 'GOOD LIGHT' | 'LOW LIGHT' = 'GOOD LIGHT';

  type Grain = {
    x: number;
    y: number;
    r: number;
    speed: number;
    tone: number;
    long: number;
    broken: boolean;
  };

  let canvas: HTMLCanvasElement;
  let field: Field;
  let ctx: CanvasRenderingContext2D;
  let inks = { light: '#e9e7e4', accent: '#ff2d42' };
  let grains: Grain[] = [];
  let found = 0;
  let missed = 0;

  function rng(seed: number) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  const rand = rng(7731);

  function spawn(cols: number, rows: number, atRight: boolean): Grain {
    const broken = rand() < 0.22;
    return {
      x: atRight ? cols + rand() * 10 : rand() * cols,
      y: rows * 0.3 + rand() * rows * 0.4,
      r: broken ? 1.6 + rand() * 0.6 : 2.3 + rand() * 0.9,
      speed: 0.14 + rand() * 0.05,
      tone: 0.45 + rand() * 0.55,
      long: broken ? 1.5 : 2.4 + rand(),
      broken,
    };
  }

  /**
   * Confidence falls with how little the grain stands out from the belt.
   * Low light compresses that contrast, so dim grains drop under threshold.
   */
  function confidence(g: Grain): number {
    const lift = active === 'LOW LIGHT' ? 0.42 : 1;
    return Math.min(0.99, g.tone * lift + (g.broken ? -0.08 : 0.06));
  }

  const THRESHOLD = 0.4;

  function draw(t: number) {
    clearField(field);
    const { cols, rows } = field;

    const beltTop = Math.floor(rows * 0.22);
    const beltBottom = Math.floor(rows * 0.82);
    const winX0 = Math.floor(cols * 0.28);
    const winX1 = Math.floor(cols * 0.72);

    // Belt: moving tread marks, so the direction of travel is obvious.
    const tread = Math.floor((t / 90) % 6);
    for (let x = 0; x < cols; x++) {
      plot(field, x, beltTop, 0.26);
      plot(field, x, beltBottom, 0.26);
      if ((x + tread) % 6 === 0) {
        for (let y = beltTop + 1; y < beltBottom; y += 3) plot(field, x, y, 0.07);
      }
    }

    // Inspection window: the camera's field of view.
    for (let y = beltTop - 3; y <= beltBottom + 3; y++) {
      plot(field, winX0, y, 0.4);
      plot(field, winX1, y, 0.4);
    }

    let nowFound = 0;
    let nowMissed = 0;

    for (const g of grains) {
      g.x -= g.speed;

      const dim = active === 'LOW LIGHT' ? 0.52 : 1;
      // Grains are drawn as short ellipses, long axis along the belt.
      for (let a = -g.long; a <= g.long; a += 0.5) {
        blob(field, g.x + a, g.y, g.r * 0.72, g.tone * dim);
      }

      const inWindow = g.x > winX0 && g.x < winX1;
      if (!inWindow) continue;

      const conf = confidence(g);
      if (conf >= THRESHOLD) {
        nowFound++;
        // Box, drawn as corner brackets rather than a full outline so it
        // stays legible at this dot size.
        const x0 = Math.round(g.x - g.long - 2);
        const x1 = Math.round(g.x + g.long + 2);
        const y0 = Math.round(g.y - g.r - 2);
        const y1 = Math.round(g.y + g.r + 2);
        const arm = 2;
        for (let k = 0; k <= arm; k++) {
          plot(field, x0 + k, y0, 1, INK_ACCENT);
          plot(field, x1 - k, y0, 1, INK_ACCENT);
          plot(field, x0 + k, y1, 1, INK_ACCENT);
          plot(field, x1 - k, y1, 1, INK_ACCENT);
          plot(field, x0, y0 + k, 1, INK_ACCENT);
          plot(field, x0, y1 - k, 1, INK_ACCENT);
          plot(field, x1, y0 + k, 1, INK_ACCENT);
          plot(field, x1, y1 - k, 1, INK_ACCENT);
        }
      } else {
        nowMissed++;
      }
    }

    found = nowFound;
    missed = nowMissed;

    // Recycle grains that have left the belt.
    for (const g of grains) {
      if (g.x < -8) Object.assign(g, spawn(cols, rows, true));
    }

    // Camera housing above the window.
    const camX = Math.floor((winX0 + winX1) / 2);
    rect(field, camX - 4, beltTop - 8, 9, 3, 0.5);
    plot(field, camX, beltTop - 5, 0.9, INK_ACCENT);

    paint(ctx, field, inks);
  }

  onMount(() => {
    const c = canvas.getContext('2d');
    if (!c) return;
    ctx = c;

    const styles = getComputedStyle(document.documentElement);
    inks = {
      light: styles.getPropertyValue('--text-1').trim() || inks.light,
      accent: styles.getPropertyValue('--accent-500').trim() || inks.accent,
    };

    const build = () => {
      const { width, height } = fit(canvas, ctx);
      field = createField(width, height, cellFor(width));
      grains = Array.from({ length: 26 }, () =>
        spawn(field.cols, field.rows, false),
      );
      // Resizing wipes the canvas and ResizeObserver fires as soon as we
      // observe, so repaint now rather than waiting for a frame that may be
      // throttled away or switched off by reduced motion.
      draw(0);
    };
    build();

    const ro = new ResizeObserver(build);
    ro.observe(canvas);

    const handle = loop(canvas, draw);
    return () => {
      handle.stop();
      ro.disconnect();
    };
  });
</script>

<figure>
  <canvas bind:this={canvas}></canvas>

  <figcaption>
    <span>in frame <b>{found + missed}</b></span>
    <span>detected <b class="hit">{found}</b></span>
    <span>missed <b class:warn={missed > 0}>{missed}</b></span>
    <span class="note">
      {active === 'LOW LIGHT'
        ? 'contrast collapses, the dim grains fall under threshold'
        : 'augmented for light and texture, the dim grains come back'}
    </span>
  </figcaption>
</figure>

<style>
  figure {
    margin: 0;
  }

  canvas {
    display: block;
    width: 100%;
    /* Sized by ratio rather than a fixed height: the figure is now as
       wide as the page, and a flat strip on desktop or a letterbox on a
       phone would both read as broken. min-height takes over on narrow
       screens, where the ratio alone would leave it too short. */
    height: auto;
    aspect-ratio: 16 / 6;
    min-height: 210px;
    max-height: 440px;
  }

  figcaption {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-4);
    align-items: baseline;
    margin-top: var(--s-4);
    padding-top: 12px;
    border-top: 1px solid var(--line-soft);
    font-size: var(--fs-xs);
    color: var(--text-3);
  }

  b {
    font-weight: 500;
    color: var(--text-1);
    font-variant-numeric: tabular-nums;
    margin-left: 5px;
  }

  b.hit {
    color: var(--accent-500);
  }

  b.warn {
    color: var(--accent-400);
  }

  .note {
    margin-left: auto;
    color: var(--text-3);
  }
</style>
