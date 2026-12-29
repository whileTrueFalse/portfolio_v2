/**
 * Real sentence embeddings, in the browser. Loads all-MiniLM-L6-v2 through
 * transformers.js, runs on WebGPU when the browser has it and WASM when it
 * does not. No server, no API key, nothing faked.
 */

export type Progress = { label: string; percent: number };

type Extractor = (
  input: string | string[],
  options: { pooling: 'mean'; normalize: boolean },
) => Promise<{ tolist(): number[][] }>;

let extractor: Extractor | null = null;
export let backend = 'unknown';

export const MODEL = 'Xenova/all-MiniLM-L6-v2';

/**
 * Loaded from a CDN rather than npm on purpose: the npm package drags in
 * onnxruntime-node, which downloads ~100 MB of native binaries that a browser
 * build never runs.
 */
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';

export async function loadModel(onProgress: (p: Progress) => void) {
  if (extractor) return extractor;

  const mod: any = await import(/* @vite-ignore */ LIB);
  mod.env.allowLocalModels = false;

  const hasWebGpu = typeof navigator !== 'undefined' && 'gpu' in navigator;
  // several files report progress separately, so track the slowest one
  const seen = new Map<string, number>();
  const report = (data: { status?: string; progress?: number; file?: string }) => {
    if (data.status === 'progress' && typeof data.progress === 'number') {
      seen.set(data.file ?? 'weights', data.progress);
      const values = [...seen.values()];
      const percent = values.reduce((a, b) => a + b, 0) / values.length;
      onProgress({
        label: percent < 99 ? `Downloading weights ${Math.round(percent)}%` : 'Starting the runtime',
        percent,
      });
    }
  };

  try {
    extractor = (await mod.pipeline('feature-extraction', MODEL, {
      dtype: 'q8',
      device: hasWebGpu ? 'webgpu' : 'wasm',
      progress_callback: report,
    })) as unknown as Extractor;
    backend = hasWebGpu ? 'WebGPU' : 'WASM';
  } catch {
    // some browsers advertise WebGPU but fail to create a device
    extractor = (await mod.pipeline('feature-extraction', MODEL, {
      progress_callback: report,
    })) as unknown as Extractor;
    backend = 'WASM';
  }

  return extractor;
}

export async function embed(texts: string[]): Promise<number[][]> {
  if (!extractor) throw new Error('model not loaded');
  const out = await extractor(texts, { pooling: 'mean', normalize: true });
  return out.tolist();
}

/** Vectors come back normalised, so a dot product is the cosine. */
export function cosine(a: number[], b: number[]) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}

/**
 * Two principal components by power iteration, so the 384-dimensional vectors
 * can be drawn on a flat panel.
 */
export function project(vectors: number[][]): Array<[number, number]> {
  const n = vectors.length;
  const d = vectors[0]?.length ?? 0;
  if (!n || !d) return [];

  const mean = new Array(d).fill(0);
  for (const v of vectors) for (let i = 0; i < d; i++) mean[i] += v[i] / n;
  const centred = vectors.map((v) => v.map((x, i) => x - mean[i]));

  const component = (data: number[][]) => {
    let v = new Array(d).fill(0).map((_, i) => Math.sin(i * 12.9898) % 1 || 0.1);
    for (let iter = 0; iter < 24; iter++) {
      const next = new Array(d).fill(0);
      for (const row of data) {
        let dot = 0;
        for (let i = 0; i < d; i++) dot += row[i] * v[i];
        for (let i = 0; i < d; i++) next[i] += row[i] * dot;
      }
      let norm = Math.hypot(...next) || 1;
      v = next.map((x) => x / norm);
    }
    return v;
  };

  const pc1 = component(centred);
  const deflated = centred.map((row) => {
    let dot = 0;
    for (let i = 0; i < d; i++) dot += row[i] * pc1[i];
    return row.map((x, i) => x - dot * pc1[i]);
  });
  const pc2 = component(deflated);

  const points = centred.map((row) => {
    let x = 0;
    let y = 0;
    for (let i = 0; i < d; i++) {
      x += row[i] * pc1[i];
      y += row[i] * pc2[i];
    }
    return [x, y] as [number, number];
  });

  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const sx = Math.max(Math.abs(Math.min(...xs)), Math.abs(Math.max(...xs))) || 1;
  const sy = Math.max(Math.abs(Math.min(...ys)), Math.abs(Math.max(...ys))) || 1;
  return points.map(([x, y]) => [x / sx, y / sy] as [number, number]);
}

/** Used only if the model cannot load, so the section is never dead. */
export function keywordScore(query: string, text: string) {
  const words = query.toLowerCase().match(/[a-z0-9+#]+/g) ?? [];
  const hay = text.toLowerCase();
  let hits = 0;
  for (const w of words) if (w.length > 2 && hay.includes(w)) hits++;
  return words.length ? hits / words.length : 0;
}
