/**
 * A small multilayer perceptron, trained in the browser so the loss curve on
 * the page is a real run rather than a drawn shape. Deliberately plain: dense
 * layers, tanh hidden units, a sigmoid output and binary cross-entropy, with
 * momentum SGD. No framework, because the whole point is that the numbers are
 * produced on the visitor's machine while they watch.
 */

export type Dataset = { xs: number[][]; ys: number[] };

/** Deterministic generator, so a seed reproduces a run exactly. */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

/** Box-Muller, for noise that looks like measurement noise. */
function gauss(r: () => number): number {
  const u = Math.max(1e-9, r());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}

/**
 * Two interleaving crescents. Not linearly separable, so a linear model is
 * stuck near chance and the curve has somewhere to go, but comfortably
 * separable by a small MLP — which matters, because a loss curve that flatlines
 * at 0.69 would be a demo of nothing.
 */
export function twoMoons(n: number, noise: number, seed: number): Dataset {
  const r = rng(seed);
  const xs: number[][] = [];
  const ys: number[] = [];
  for (let i = 0; i < n; i++) {
    const upper = i % 2 === 0;
    const t = Math.PI * r();
    if (upper) {
      xs.push([
        Math.cos(t) - 0.5 + gauss(r) * noise,
        Math.sin(t) - 0.2 + gauss(r) * noise,
      ]);
      ys.push(1);
    } else {
      xs.push([
        1 - Math.cos(t) - 0.5 + gauss(r) * noise,
        1 - Math.sin(t) - 0.6 + gauss(r) * noise,
      ]);
      ys.push(0);
    }
  }
  return { xs, ys };
}

export type Net = {
  shape: number[];
  w: Float64Array[];
  b: Float64Array[];
  vw: Float64Array[];
  vb: Float64Array[];
};

export function createNet(shape: number[], seed: number): Net {
  const r = rng(seed);
  const w: Float64Array[] = [];
  const b: Float64Array[] = [];
  const vw: Float64Array[] = [];
  const vb: Float64Array[] = [];
  for (let l = 0; l < shape.length - 1; l++) {
    const fan = shape[l];
    const size = shape[l] * shape[l + 1];
    const layer = new Float64Array(size);
    // Xavier-ish: keeps tanh units off their flat regions at step zero.
    const scale = Math.sqrt(1 / fan);
    for (let i = 0; i < size; i++) layer[i] = gauss(r) * scale;
    w.push(layer);
    b.push(new Float64Array(shape[l + 1]));
    vw.push(new Float64Array(size));
    vb.push(new Float64Array(shape[l + 1]));
  }
  return { shape, w, b, vw, vb };
}

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

/** Forward pass, returning every layer's activations for use in backprop. */
export function forward(net: Net, x: number[]): number[][] {
  const acts: number[][] = [x];
  const layers = net.shape.length - 1;
  for (let l = 0; l < layers; l++) {
    const inN = net.shape[l];
    const outN = net.shape[l + 1];
    const prev = acts[l];
    const next = new Array<number>(outN);
    for (let j = 0; j < outN; j++) {
      let sum = net.b[l][j];
      for (let i = 0; i < inN; i++) sum += prev[i] * net.w[l][j * inN + i];
      next[j] = l === layers - 1 ? sigmoid(sum) : Math.tanh(sum);
    }
    acts.push(next);
  }
  return acts;
}

export function predict(net: Net, x: number[]): number {
  const acts = forward(net, x);
  return acts[acts.length - 1][0];
}

export type Step = { loss: number; acc: number };

/**
 * One epoch of full-batch momentum SGD. Returns the loss and accuracy measured
 * before the update, which is the convention that makes epoch 0 the untrained
 * baseline.
 */
export function trainEpoch(net: Net, data: Dataset, lr: number, momentum = 0.9): Step {
  const layers = net.shape.length - 1;
  const gw = net.w.map((a) => new Float64Array(a.length));
  const gb = net.b.map((a) => new Float64Array(a.length));

  let loss = 0;
  let correct = 0;
  const n = data.xs.length;

  for (let s = 0; s < n; s++) {
    const acts = forward(net, data.xs[s]);
    const out = acts[layers][0];
    const y = data.ys[s];

    const p = Math.min(1 - 1e-7, Math.max(1e-7, out));
    loss += -(y * Math.log(p) + (1 - y) * Math.log(1 - p));
    if ((p >= 0.5 ? 1 : 0) === y) correct++;

    // delta at the output: sigmoid + BCE collapses to (p - y).
    let delta = [p - y];

    for (let l = layers - 1; l >= 0; l--) {
      const inN = net.shape[l];
      const outN = net.shape[l + 1];
      const prev = acts[l];
      const nextDelta = new Array<number>(inN).fill(0);

      for (let j = 0; j < outN; j++) {
        const d = delta[j];
        gb[l][j] += d;
        for (let i = 0; i < inN; i++) {
          gw[l][j * inN + i] += d * prev[i];
          nextDelta[i] += d * net.w[l][j * inN + i];
        }
      }

      if (l > 0) {
        // tanh' = 1 - tanh^2, and prev already holds tanh(z).
        for (let i = 0; i < inN; i++) nextDelta[i] *= 1 - prev[i] * prev[i];
      }
      delta = nextDelta;
    }
  }

  for (let l = 0; l < layers; l++) {
    for (let i = 0; i < net.w[l].length; i++) {
      net.vw[l][i] = momentum * net.vw[l][i] - (lr * gw[l][i]) / n;
      net.w[l][i] += net.vw[l][i];
    }
    for (let j = 0; j < net.b[l].length; j++) {
      net.vb[l][j] = momentum * net.vb[l][j] - (lr * gb[l][j]) / n;
      net.b[l][j] += net.vb[l][j];
    }
  }

  return { loss: loss / n, acc: correct / n };
}
