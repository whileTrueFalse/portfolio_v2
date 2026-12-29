import { describe, expect, it } from 'vitest';

/**
 * Deployment config guard.
 *
 * Vercel validates vercel.json against a strict schema and rejects unknown
 * properties, but it only does so at import or deploy time — so a typo here
 * surfaces as a failed deploy rather than a failed build. A stray "comment"
 * key inside a header object cost one deploy already; this catches the next
 * one locally.
 */

const files = import.meta.glob('../../vercel.json', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const raw = Object.values(files)[0];

type Header = { key: string; value: string };
type Rule = { source: string; headers: Header[] };

describe('vercel.json', () => {
  it('is present and parses', () => {
    expect(raw).toBeTruthy();
    expect(() => JSON.parse(raw)).not.toThrow();
  });

  it('uses only properties the schema allows', () => {
    const config = JSON.parse(raw) as {
      headers: Rule[];
      [k: string]: unknown;
    };

    for (const rule of config.headers) {
      // A rule may carry source/headers plus the optional matchers.
      for (const key of Object.keys(rule)) {
        expect(['source', 'headers', 'has', 'missing']).toContain(key);
      }
      // A header is exactly a key and a value. Nothing else is permitted,
      // which is why notes cannot live in this file.
      for (const header of rule.headers) {
        expect(Object.keys(header).sort()).toEqual(['key', 'value']);
        expect(typeof header.key).toBe('string');
        expect(typeof header.value).toBe('string');
      }
    }
  });

  it('still ships the security headers the site relies on', () => {
    const config = JSON.parse(raw) as { headers: Rule[] };
    const keys = config.headers.flatMap((r) => r.headers.map((h) => h.key));
    expect(keys).toContain('X-Content-Type-Options');
    expect(keys).toContain('Referrer-Policy');
    expect(keys).toContain('Strict-Transport-Security');
    expect(keys.some((k) => k.startsWith('Content-Security-Policy'))).toBe(true);
  });

  it('keeps the CDN the retrieval model loads from inside the CSP', () => {
    const config = JSON.parse(raw) as { headers: Rule[] };
    const csp = config.headers
      .flatMap((r) => r.headers)
      .find((h) => h.key.startsWith('Content-Security-Policy'))!.value;
    // transformers.js and the model weights come from these two origins; drop
    // them and the Ask section silently stops working under an enforced CSP.
    expect(csp).toContain('https://cdn.jsdelivr.net');
    expect(csp).toContain('huggingface.co');
    expect(csp).toContain("'wasm-unsafe-eval'");
  });
});
