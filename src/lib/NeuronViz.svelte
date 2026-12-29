<script lang="ts">
  import { onMount } from 'svelte';
  import {
    cellFor,
    INK_ACCENT,
    blob,
    clearField,
    createField,
    fit,
    line,
    loop,
    paint,
    plot,
    type Field,
  } from './dither';

  /**
   * A 4-5-5-2 network with signal travelling through it. The weights are
   * fixed random values and the activations are a real forward pass over
   * them — tanh on the hidden layers, softmax at the output — so the node
   * brightnesses and the readout agree with each other rather than being
   * two separate animations.
   */

  const SHAPE = [4, 5, 5, 2];
  const INPUT_LABELS = ['pixels', 'edges', 'texture', 'scale'];
  const OUTPUT_LABELS = ['pass', 'reject'];

  let canvas: HTMLCanvasElement;
  let field: Field;
  let ctx: CanvasRenderingContext2D;
  let inks = { light: '#e9e7e4', accent: '#ff2d42' };

  /** Node centres in cell space, filled on layout. */
  let nodes: { x: number; y: number; layer: number; i: number }[] = [];
  let activations: number[][] = SHAPE.map((n) => new Array(n).fill(0));
  let weights: number[][][] = [];
  let picked: { layer: number; i: number } | null = null;

  /** Seeded so the same network renders for everyone. */
  function rng(seed: number) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function buildWeights() {
    const r = rng(20260617);
    weights = [];
    for (let l = 0; l < SHAPE.length - 1; l++) {
      const layer: number[][] = [];
      for (let j = 0; j < SHAPE[l + 1]; j++) {
        const row: number[] = [];
        for (let i = 0; i < SHAPE[l]; i++) row.push(r() * 2 - 1);
        layer.push(row);
      }
      weights.push(layer);
    }
  }

  function forward(input: number[]): number[][] {
    const out: number[][] = [input];
    for (let l = 0; l < weights.length; l++) {
      const prev = out[l];
      const next: number[] = [];
      for (let j = 0; j < SHAPE[l + 1]; j++) {
        let sum = 0;
        for (let i = 0; i < SHAPE[l]; i++) sum += prev[i] * weights[l][j][i];
        next.push(l === weights.length - 1 ? sum : Math.tanh(sum));
      }
      if (l === weights.length - 1) {
        const m = Math.max(...next);
        const ex = next.map((v) => Math.exp(v - m));
        const total = ex.reduce((a, b) => a + b, 0);
        out.push(ex.map((v) => v / total));
      } else {
        out.push(next);
      }
    }
    return out;
  }

  function layout(w: number, h: number) {
    nodes = [];
    const padX = Math.max(10, w * 0.12);
    const padY = Math.max(6, h * 0.14);
    const spanX = w - padX * 2;
    SHAPE.forEach((count, layer) => {
      const x = padX + (spanX * layer) / (SHAPE.length - 1);
      const spanY = h - padY * 2;
      for (let i = 0; i < count; i++) {
        const y =
          count === 1 ? h / 2 : padY + (spanY * i) / (count - 1);
        nodes.push({ x, y, layer, i });
      }
    });
  }

  function draw(t: number) {
    clearField(field);
    const { cols, rows } = field;

    // Input drifts slowly, so the whole network keeps moving without any
    // part of it being animated independently of the maths.
    const input = INPUT_LABELS.map((_, i) =>
      Math.sin(t / 1400 + i * 1.7) * 0.9,
    );
    activations = forward(input);

    // Edges first, dimmed by weight magnitude.
    for (let l = 0; l < SHAPE.length - 1; l++) {
      const from = nodes.filter((n) => n.layer === l);
      const to = nodes.filter((n) => n.layer === l + 1);
      for (const a of from) {
        for (const b of to) {
          const w = weights[l][b.i][a.i];
          const strength = Math.abs(w);
          if (strength < 0.22) continue;
          line(field, a.x, a.y, b.x, b.y, 0.1 + strength * 0.16);
        }
      }
    }

    // Pulses riding the strongest edge out of each node.
    const phase = (t / 2200) % 1;
    for (let l = 0; l < SHAPE.length - 1; l++) {
      const from = nodes.filter((n) => n.layer === l);
      const to = nodes.filter((n) => n.layer === l + 1);
      for (const a of from) {
        const act = Math.abs(activations[l][a.i]);
        if (act < 0.25) continue;
        let best = to[0];
        let bestW = -1;
        for (const b of to) {
          const w = Math.abs(weights[l][b.i][a.i]);
          if (w > bestW) {
            bestW = w;
            best = b;
          }
        }
        const local = (phase + l * 0.14) % 1;
        const px = a.x + (best.x - a.x) * local;
        const py = a.y + (best.y - a.y) * local;
        blob(field, px, py, 1.6, 0.55 + act * 0.45, INK_ACCENT);
      }
    }

    // Nodes, sized by layer and lit by activation.
    for (const n of nodes) {
      const act = Math.abs(activations[n.layer][n.i]);
      const isPicked =
        picked && picked.layer === n.layer && picked.i === n.i;
      const r = (n.layer === 0 || n.layer === SHAPE.length - 1 ? 2.6 : 3.2) +
        act * 1.5;
      blob(field, n.x, n.y, r, 0.35 + act * 0.65, isPicked ? INK_ACCENT : 0);
      if (isPicked) {
        // Reticle, so a clicked node reads as selected and not just brighter.
        const g = r + 2.4;
        for (let k = -2; k <= 2; k++) {
          plot(field, Math.round(n.x + g), Math.round(n.y + k), 0.9, INK_ACCENT);
          plot(field, Math.round(n.x - g), Math.round(n.y + k), 0.9, INK_ACCENT);
          plot(field, Math.round(n.x + k), Math.round(n.y + g), 0.9, INK_ACCENT);
          plot(field, Math.round(n.x + k), Math.round(n.y - g), 0.9, INK_ACCENT);
        }
      }
    }

    // A faint floor so the figure sits on something.
    for (let x = 0; x < cols; x += 2) plot(field, x, rows - 1, 0.1);

    paint(ctx, field, inks);
  }

  function pick(event: MouseEvent) {
    const r = canvas.getBoundingClientRect();
    const cx = (event.clientX - r.left) / field.cell;
    const cy = (event.clientY - r.top) / field.cell;
    let best: (typeof nodes)[number] | null = null;
    let bestD = 7;
    for (const n of nodes) {
      const d = Math.hypot(n.x - cx, n.y - cy);
      if (d < bestD) {
        bestD = d;
        best = n;
      }
    }
    picked = best ? { layer: best.layer, i: best.i } : null;
  }

  $: readout = picked
    ? `${
        picked.layer === 0
          ? INPUT_LABELS[picked.i]
          : picked.layer === SHAPE.length - 1
            ? OUTPUT_LABELS[picked.i]
            : `h${picked.layer}.${picked.i}`
      } = ${(activations[picked.layer]?.[picked.i] ?? 0).toFixed(3)}`
    : '';

  onMount(() => {
    const c = canvas.getContext('2d');
    if (!c) return;
    ctx = c;

    const styles = getComputedStyle(document.documentElement);
    inks = {
      light: styles.getPropertyValue('--text-1').trim() || inks.light,
      accent: styles.getPropertyValue('--accent-500').trim() || inks.accent,
    };

    buildWeights();

    const build = () => {
      const { width, height } = fit(canvas, ctx);
      field = createField(width, height, cellFor(width));
      layout(field.cols, field.rows);
      // Setting canvas.width above wipes the canvas, and ResizeObserver fires
      // once the moment we observe it. Without repainting here the figure
      // stays blank until the next animation frame, which never arrives if
      // the loop is throttled or reduced motion has switched it off.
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
  <canvas
    bind:this={canvas}
    on:click={pick}
    on:keydown={(e) => e.key === 'Escape' && (picked = null)}
    tabindex="0"
    aria-label="A four layer neural network with signal travelling through it. Click a node to read its activation."
  ></canvas>

  <figcaption>
    <span class="legend">
      {#each SHAPE as count, i (i)}
        <span class="layer">
          {i === 0 ? 'in' : i === SHAPE.length - 1 ? 'out' : `h${i}`}
          <b>{count}</b>
        </span>
      {/each}
    </span>
    <span class="readout">{readout || 'click a node'}</span>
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
    aspect-ratio: 5 / 2;
    min-height: 210px;
    max-height: 440px;
    cursor: crosshair;
  }

  figcaption {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--s-4);
    flex-wrap: wrap;
    margin-top: var(--s-4);
    padding-top: 12px;
    border-top: 1px solid var(--line-soft);
    font-size: var(--fs-xs);
    color: var(--text-3);
  }

  .legend {
    display: flex;
    gap: var(--s-4);
  }

  .layer b {
    color: var(--text-2);
    font-weight: 500;
    margin-left: 5px;
  }

  .readout {
    color: var(--accent-500);
    font-variant-numeric: tabular-nums;
  }
</style>
