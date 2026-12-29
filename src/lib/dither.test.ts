import { describe, expect, it } from 'vitest';
import {
  INK_ACCENT,
  bayer,
  blob,
  cellFor,
  clearField,
  createField,
  line,
  plot,
  rect,
} from './dither';

/**
 * The figures are drawn in cell space, so these guard the grid itself. A
 * silently empty field or a grid that changes shape between a phone and a
 * desktop would leave the illustrations blank or distorted with nothing in
 * the build to catch it.
 */

describe('bayer matrix', () => {
  it('stays strictly inside the unit interval', () => {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const t = bayer(x, y);
        expect(t).toBeGreaterThan(0);
        expect(t).toBeLessThan(1);
      }
    }
  });

  it('uses all 64 thresholds exactly once, which is what makes it even', () => {
    const seen = new Set<number>();
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) seen.add(bayer(x, y));
    expect(seen.size).toBe(64);
  });

  it('tiles every 8 cells', () => {
    expect(bayer(9, 3)).toBe(bayer(1, 3));
    expect(bayer(2, 11)).toBe(bayer(2, 3));
  });
});

describe('cellFor', () => {
  it('holds the column count roughly steady across viewports', () => {
    const widths = [340, 700, 1024, 1400, 1600];
    for (const w of widths) {
      const cols = Math.floor(w / cellFor(w));
      expect(cols).toBeGreaterThan(90);
      expect(cols).toBeLessThan(260);
    }
  });

  it('returns whole pixels, so the grid stays crisp', () => {
    for (const w of [333, 777, 1111]) {
      expect(Number.isInteger(cellFor(w))).toBe(true);
    }
  });
});

describe('drawing', () => {
  it('lights cells and clamps out of bounds writes', () => {
    const f = createField(400, 200, 4);
    clearField(f);
    expect(() => plot(f, -5, -5, 1)).not.toThrow();
    expect(() => plot(f, f.cols + 9, f.rows + 9, 1)).not.toThrow();
    expect(f.lum.some((v) => v > 0)).toBe(false);

    blob(f, 20, 20, 8, 1);
    expect(f.lum.filter((v) => v > 0).length).toBeGreaterThan(50);
  });

  it('never writes NaN, which would silently blank the figure', () => {
    const f = createField(300, 150, 4);
    clearField(f);
    blob(f, 10, 10, 6, 1);
    line(f, 0, 0, f.cols - 1, f.rows - 1, 0.7);
    rect(f, 4, 4, 10, 6, 0.5);
    for (const v of f.lum) expect(Number.isFinite(v)).toBe(true);
  });

  it('keeps the brightest value but lets the accent claim the cell', () => {
    const f = createField(100, 100, 4);
    clearField(f);
    plot(f, 2, 2, 0.9);
    plot(f, 2, 2, 0.3, INK_ACCENT);
    const i = 2 * f.cols + 2;
    expect(f.lum[i]).toBeCloseTo(0.9);
    expect(f.ink[i]).toBe(INK_ACCENT);
  });
});
