<script lang="ts">
  import { onMount } from 'svelte';
  import {
    cellFor,
    INK_ACCENT,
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
   * A chip floor plan with a batch streaming across it. The two tabs are the
   * two backends transformers.js actually picks between in the retrieval
   * section below, and when that section has run, the timings shown here are
   * the ones it measured on this machine rather than numbers I made up.
   */

  export let backend: '' | string = '';
  export let embedMs = 0;
  export let queryMs = 0;
  export let passages = 0;

  const COLS = 8;
  const ROWS = 4;
  /** Relative throughput. WASM is the slow path; it is why WebGPU matters. */
  const SPEED: Record<string, number> = { WEBGPU: 1, WASM: 0.28 };

  export let active: 'WEBGPU' | 'WASM' = 'WEBGPU';

  let canvas: HTMLCanvasElement;
  let field: Field;
  let ctx: CanvasRenderingContext2D;
  let inks = { light: '#e9e7e4', accent: '#ff2d42' };
  let occupancy = 0;

  /** Per-block work phase, so the grid fills unevenly like a real scheduler. */
  const offsets = Array.from(
    { length: COLS * ROWS },
    (_, i) => ((i * 37) % 23) / 23,
  );

  function draw(t: number) {
    clearField(field);
    const { cols, rows } = field;

    const margin = 3;
    const gapX = 2;
    const gapY = 2;
    const blockW = Math.max(
      3,
      Math.floor((cols - margin * 2 - gapX * (COLS - 1)) / COLS),
    );
    const blockH = Math.max(
      2,
      Math.floor((rows - margin * 2 - gapY * (ROWS - 1)) / ROWS),
    );

    const gridW = blockW * COLS + gapX * (COLS - 1);
    const gridH = blockH * ROWS + gapY * (ROWS - 1);
    const originX = Math.floor((cols - gridW) / 2);
    const originY = Math.floor((rows - gridH) / 2);

    // Package outline.
    for (let x = originX - 2; x < originX + gridW + 2; x++) {
      plot(field, x, originY - 2, 0.3);
      plot(field, x, originY + gridH + 1, 0.3);
    }
    for (let y = originY - 2; y <= originY + gridH + 1; y++) {
      plot(field, originX - 2, y, 0.3);
      plot(field, originX + gridW + 1, y, 0.3);
    }

    // The wavefront sweeps left to right at the backend's rate.
    const speed = SPEED[active] ?? 1;
    const head = ((t / 2600) * speed) % 1.35;
    let busy = 0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const bx = originX + c * (blockW + gapX);
        const by = originY + r * (blockH + gapY);

        // How far this block is along the sweep, 0 before, 1 after.
        const at = c / COLS + offsets[r * COLS + c] * 0.12;
        const lead = head - at;
        const working = lead > 0 && lead < 0.42;
        const done = lead >= 0.42;

        if (working) busy++;

        const base = done ? 0.34 : 0.16;
        rect(field, bx, by, blockW, blockH, base);

        if (working) {
          // Lit block: filled bright, in accent, with a scanline inside it.
          rect(field, bx, by, blockW, blockH, 0.95, INK_ACCENT);
          const scan = Math.floor(((lead / 0.42) * blockH) % blockH);
          rect(field, bx, by + scan, blockW, 1, 1, INK_ACCENT);
        } else if (done) {
          // Retired block keeps a corner marker, so progress is readable.
          plot(field, bx, by, 0.8);
          plot(field, bx + blockW - 1, by + blockH - 1, 0.8);
        }
      }
    }

    occupancy = Math.round((busy / (COLS * ROWS)) * 100);

    // Memory bus along the bottom, pulsing with the wavefront.
    const busY = originY + gridH + 4;
    if (busY < rows) {
      for (let x = originX - 2; x < originX + gridW + 2; x++) {
        const d = Math.abs((x - originX) / gridW - (head % 1));
        plot(field, x, busY, d < 0.06 ? 1 : 0.14, d < 0.06 ? INK_ACCENT : 0);
      }
    }

    paint(ctx, field, inks);
  }

  /** Real figures when the retrieval section has run, dashes when it hasn't. */
  $: measured = backend.toUpperCase().includes(active);
  $: perPassage =
    measured && passages > 0 && embedMs > 0
      ? `${(embedMs / passages).toFixed(1)} ms`
      : '—';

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
    <dl>
      <div>
        <dt>occupancy</dt>
        <dd>{occupancy}%</dd>
      </div>
      <div>
        <dt>per passage</dt>
        <dd>{perPassage}</dd>
      </div>
      <div>
        <dt>query</dt>
        <dd>{measured && queryMs ? `${queryMs} ms` : '—'}</dd>
      </div>
      <div>
        <dt>source</dt>
        <dd class:live={measured}>
          {measured ? 'measured here' : 'run the retrieval below'}
        </dd>
      </div>
    </dl>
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
    margin-top: var(--s-4);
    padding-top: 12px;
    border-top: 1px solid var(--line-soft);
  }

  dl {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
    gap: var(--s-3);
    margin: 0;
  }

  dt {
    font-size: var(--fs-xs);
    color: var(--text-3);
    letter-spacing: 0.06em;
  }

  dd {
    margin: 5px 0 0;
    font-size: var(--fs-sm);
    font-variant-numeric: tabular-nums;
    color: var(--text-2);
  }

  dd.live {
    color: var(--accent-500);
  }
</style>
