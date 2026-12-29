<script lang="ts">
  import { onMount } from 'svelte';
  import {
    cellFor,
    INK_ACCENT,
    clearField,
    createField,
    fit,
    paint,
    plot,
    prefersReducedMotion,
    type Field,
  } from './dither';
  import { createNet, trainEpoch, twoMoons, type Net, type Step } from './mlp';

  /**
   * A real training run, drawn as it happens. Each frame runs a few epochs of
   * the MLP in ./mlp.ts on a two-moons set and appends the measured loss and
   * accuracy, so the curve is the run — nothing here is a stored shape or an
   * eased tween towards a known endpoint.
   */

  const EPOCHS = 240;
  const LR = 0.12;
  const NOISE = 0.14;
  const SHAPE = [2, 12, 12, 1];
  const PER_FRAME = 3;

  let canvas: HTMLCanvasElement;
  let field: Field;
  let ctx: CanvasRenderingContext2D;
  let inks = { light: '#e9e7e4', accent: '#ff2d42' };

  let net: Net;
  let data = twoMoons(260, NOISE, 3);
  let history: Step[] = [];
  let running = false;
  let seed = 5;
  let raf = 0;

  $: latest = history[history.length - 1];
  $: epoch = history.length ? history.length - 1 : 0;

  export function replay() {
    seed = (seed * 31 + 7) % 9973;
    data = twoMoons(260, NOISE, seed);
    net = createNet(SHAPE, seed);
    history = [];
    running = true;
  }

  function render() {
    if (!field || !ctx) return;
    clearField(field);
    const { cols, rows } = field;

    const left = 5;
    const bottom = rows - 5;
    const top = 2;
    const right = cols - 2;
    const plotW = right - left;
    const plotH = bottom - top;

    // Axes, kept faint: the data should be what reads, not the frame.
    for (let y = top; y <= bottom; y++) plot(field, left - 1, y, 0.22);
    for (let x = left - 1; x <= right; x++) plot(field, x, bottom + 1, 0.22);

    const maxLoss = Math.max(0.8, history[0]?.loss ?? 0.9);

    // Loss as a filled dithered area. Filled rather than a stroke because a
    // one-cell line disappears under the threshold at this dot size.
    for (let x = 0; x < plotW; x++) {
      const idx = Math.floor((x / plotW) * EPOCHS);
      const step = history[Math.min(idx, history.length - 1)];
      if (!step || idx >= history.length) break;

      const h = Math.round((step.loss / maxLoss) * plotH);
      for (let k = 0; k <= h; k++) {
        // Brighter at the surface, falling away underneath, so the area has
        // a readable edge instead of a flat block.
        const depth = h === 0 ? 1 : 1 - k / h;
        plot(field, left + x, bottom - k, 0.25 + depth * 0.6);
      }
    }

    // Accuracy as a single accent trace over the top.
    let prevY = -1;
    for (let x = 0; x < plotW; x++) {
      const idx = Math.floor((x / plotW) * EPOCHS);
      if (idx >= history.length) break;
      const acc = history[idx].acc;
      const y = bottom - Math.round(acc * plotH);
      if (prevY >= 0) {
        const lo = Math.min(prevY, y);
        const hi = Math.max(prevY, y);
        for (let yy = lo; yy <= hi; yy++) plot(field, left + x, yy, 1, INK_ACCENT);
      } else {
        plot(field, left + x, y, 1, INK_ACCENT);
      }
      prevY = y;
    }

    // Head marker on the live edge of the run.
    if (history.length && history.length < EPOCHS) {
      const x = left + Math.floor((history.length / EPOCHS) * plotW);
      for (let y = top; y <= bottom; y += 2) plot(field, x, y, 0.5, INK_ACCENT);
    }

    paint(ctx, field, inks);
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (running) {
      for (let i = 0; i < PER_FRAME && history.length <= EPOCHS; i++) {
        history = [...history, trainEpoch(net, data, LR)];
      }
      if (history.length > EPOCHS) running = false;
    }
    render();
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

    net = createNet(SHAPE, seed);

    const build = () => {
      const { width, height } = fit(canvas, ctx);
      field = createField(width, height, cellFor(width));
      render();
    };
    build();

    const ro = new ResizeObserver(build);
    ro.observe(canvas);

    // Start once the chart is actually on screen, so the run the visitor sees
    // begins when they arrive rather than having finished before they scroll.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !history.length) {
          if (prefersReducedMotion()) {
            // Still real, just computed at once instead of animated.
            const all: Step[] = [];
            for (let e = 0; e <= EPOCHS; e++) all.push(trainEpoch(net, data, LR));
            history = all;
            render();
          } else {
            running = true;
          }
        }
      },
      { rootMargin: '80px' },
    );
    io.observe(canvas);

    if (!prefersReducedMotion()) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  });
</script>

<figure>
  <div class="head">
    <span class="axis">loss</span>
    <span class="state">
      {#if running}
        training
      {:else if history.length}
        converged in {EPOCHS} epochs
      {:else}
        waiting
      {/if}
    </span>
  </div>

  <canvas bind:this={canvas}></canvas>

  <figcaption>
    <dl>
      <div>
        <dt>epoch</dt>
        <dd>{epoch} / {EPOCHS}</dd>
      </div>
      <div>
        <dt>loss</dt>
        <dd>{latest ? latest.loss.toFixed(4) : '—'}</dd>
      </div>
      <div>
        <dt>accuracy</dt>
        <dd class="hit">{latest ? `${(latest.acc * 100).toFixed(1)}%` : '—'}</dd>
      </div>
      <div>
        <dt>params</dt>
        <dd>{2 * 12 + 12 + 12 * 12 + 12 + 12 + 1}</dd>
      </div>
    </dl>
  </figcaption>
</figure>

<style>
  figure {
    margin: 0;
  }

  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: var(--fs-xs);
    color: var(--text-3);
    margin-bottom: 8px;
  }

  .state {
    color: var(--accent-500);
  }

  canvas {
    display: block;
    width: 100%;
    /* Sized by ratio rather than a fixed height: the figure is now as
       wide as the page, and a flat strip on desktop or a letterbox on a
       phone would both read as broken. min-height takes over on narrow
       screens, where the ratio alone would leave it too short. */
    height: auto;
    aspect-ratio: 16 / 5;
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
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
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

  dd.hit {
    color: var(--accent-500);
  }
</style>
