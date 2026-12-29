import { describe, expect, it } from 'vitest';
import { cosine, keywordScore, project } from './embed';

describe('cosine', () => {
  it('is 1 for identical unit vectors', () => {
    const v = [0.6, 0.8];
    expect(cosine(v, v)).toBeCloseTo(1, 10);
  });

  it('is 0 for orthogonal vectors', () => {
    expect(cosine([1, 0], [0, 1])).toBe(0);
  });

  it('is negative for opposed vectors', () => {
    expect(cosine([1, 0], [-1, 0])).toBe(-1);
  });

  it('reads only as far as the first vector, so it cannot run off the end', () => {
    expect(() => cosine([1, 0], [1])).not.toThrow();
  });
});

describe('keywordScore', () => {
  it('scores a full match at 1', () => {
    expect(keywordScore('vision models', 'computer vision models here')).toBe(1);
  });

  it('scores no match at 0', () => {
    expect(keywordScore('kubernetes', 'computer vision models')).toBe(0);
  });

  it('returns 0 rather than dividing by zero on an empty query', () => {
    expect(keywordScore('', 'anything at all')).toBe(0);
  });

  it('ignores words of three characters or fewer', () => {
    // "of" and "a" are skipped, so only "vision" can score
    expect(keywordScore('a of vision', 'vision')).toBeCloseTo(1 / 3, 5);
  });

  it('is case insensitive', () => {
    expect(keywordScore('VISION', 'vision')).toBe(1);
  });
});

describe('project', () => {
  const spread = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
  ];

  it('returns one point per input vector', () => {
    expect(project(spread)).toHaveLength(spread.length);
  });

  it('normalises both axes into -1..1', () => {
    for (const [x, y] of project(spread)) {
      expect(Math.abs(x)).toBeLessThanOrEqual(1.0001);
      expect(Math.abs(y)).toBeLessThanOrEqual(1.0001);
    }
  });

  it('survives an empty input', () => {
    expect(project([])).toEqual([]);
  });

  it('survives a single vector without dividing by zero', () => {
    const out = project([[1, 2, 3]]);
    expect(out).toHaveLength(1);
    expect(Number.isFinite(out[0][0])).toBe(true);
    expect(Number.isFinite(out[0][1])).toBe(true);
  });

  it('keeps opposed inputs on opposite sides of the first axis', () => {
    const [a, b] = project([
      [1, 0, 0],
      [-1, 0, 0],
    ]);
    expect(Math.sign(a[0])).toBe(-Math.sign(b[0]));
  });
});
