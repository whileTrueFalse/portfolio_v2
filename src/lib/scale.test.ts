import { describe, expect, it } from 'vitest';

/**
 * Type scale guard.
 *
 * Twice now the page has been reported as "still small" after the scale
 * tokens were raised, because components had hardcoded their own pixel sizes
 * and quietly ignored the tokens. This fails the build if that creeps back,
 * so changing --fs-* always moves the whole page.
 *
 * Sources come through Vite rather than node:fs, which keeps the test under
 * the project's existing browser-targeted tsconfig with no extra type
 * packages. Components load as raw text; the stylesheet has to come through
 * ?inline, because Vite hands back an empty string for a .css file requested
 * as ?raw. That needs `test.css` enabled in vite.config.ts.
 */

import appCssInline from '../app.css?inline';

const sources = import.meta.glob('../**/*.svelte', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const appCss = appCssInline as unknown as string;

describe('type scale', () => {
  it('finds the stylesheet and components, so a bad glob cannot pass silently', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(8);
    expect(appCss.length).toBeGreaterThan(1000);
    expect(appCss).toContain('--fs-base');
  });

  it('sets no font size in raw pixels', () => {
    const offenders: string[] = [];
    for (const [path, text] of Object.entries({
      ...sources,
      'app.css': appCss,
    })) {
      text.split('\n').forEach((line: string, i: number) => {
        const match = line.match(/font-size:\s*(\d+(?:\.\d+)?)px/);
        if (match) {
          offenders.push(`${path.split('/').pop()}:${i + 1} ${match[0]}`);
        }
      });
    }
    expect(offenders).toEqual([]);
  });

  it('keeps the body size above the threshold that makes iOS zoom inputs', () => {
    const base = appCss.match(/--fs-base:\s*([\d.]+)px/);
    expect(base).not.toBeNull();
    expect(Number(base![1])).toBeGreaterThanOrEqual(16);
  });

  it('keeps the scale ascending, so the steps stay distinguishable', () => {
    const read = (name: string) => {
      const m = appCss.match(new RegExp(`--fs-${name}:\\s*([^;]+);`));
      expect(m).not.toBeNull();
      // Either a plain px value or the first number inside a clamp().
      return Number(m![1].match(/([\d.]+)px/)![1]);
    };
    const steps = ['xs', 'sm', 'base', 'md', 'lg', 'xl', '2xl', '3xl'].map(read);
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i]).toBeGreaterThan(steps[i - 1]);
    }
  });
});
