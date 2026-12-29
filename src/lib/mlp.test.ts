import { describe, expect, it } from 'vitest';
import { createNet, predict, rng, trainEpoch, twoMoons } from './mlp';

/**
 * The visual on the page is a real training run, so these guard the thing that
 * would quietly ruin it: a network that does not actually learn. An earlier
 * version of this demo shipped a dataset its model could not separate, and the
 * loss sat flat at chance while claiming to train.
 */

describe('rng', () => {
  it('is deterministic for a seed', () => {
    const a = rng(42);
    const b = rng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('stays inside the unit interval', () => {
    const r = rng(9);
    for (let i = 0; i < 500; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('twoMoons', () => {
  it('returns balanced labels', () => {
    const { xs, ys } = twoMoons(200, 0.08, 1);
    expect(xs).toHaveLength(200);
    const positives = ys.filter((y) => y === 1).length;
    expect(positives).toBe(100);
  });

  it('is not linearly separable, so the curve has work to do', () => {
    // A single linear unit fitted by the same loop should stay well short of
    // what the MLP reaches below.
    const data = twoMoons(240, 0.07, 3);
    const linear = createNet([2, 1], 11);
    let last = { loss: 1, acc: 0 };
    for (let e = 0; e < 400; e++) last = trainEpoch(linear, data, 0.5);
    expect(last.acc).toBeLessThan(0.92);
  });
});

describe('training', () => {
  it('separates two moons', () => {
    const data = twoMoons(240, 0.07, 3);
    const net = createNet([2, 16, 16, 1], 5);

    const first = trainEpoch(net, data, 0.5);
    let last = first;
    for (let e = 0; e < 600; e++) last = trainEpoch(net, data, 0.5);

    expect(last.loss).toBeLessThan(first.loss);
    expect(last.acc).toBeGreaterThan(0.95);
  });

  it('produces probabilities', () => {
    const data = twoMoons(80, 0.07, 4);
    const net = createNet([2, 8, 8, 1], 6);
    for (let e = 0; e < 50; e++) trainEpoch(net, data, 0.5);
    for (const x of data.xs.slice(0, 20)) {
      const p = predict(net, x);
      expect(p).toBeGreaterThan(0);
      expect(p).toBeLessThan(1);
    }
  });
});
