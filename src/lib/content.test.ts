import { describe, expect, it } from 'vitest';
import { capabilities, meta, repos, roles, showcase } from './content';
import { corpus } from './corpus';

/**
 * These guard the content rather than the code. The failure they exist to
 * catch is a claim on the site that nothing backs up.
 */

describe('repositories', () => {
  it('all point at real github URLs', () => {
    for (const repo of repos) {
      expect(repo.url).toMatch(/^https:\/\/github\.com\/whileTrueFalse\/.+/);
    }
  });

  it('carry a real size, since the bars are drawn from it', () => {
    for (const repo of repos) {
      expect(repo.sizeKb).toBeGreaterThan(0);
      expect(Number.isFinite(repo.sizeKb)).toBe(true);
    }
  });

  it('never links the repositories that are empty', () => {
    const empty = ['rice-streamlit', 'oss_finetuned', 'TTV_v1.1', '/TTV'];
    for (const repo of repos) {
      for (const name of empty) {
        expect(repo.url.endsWith(name)).toBe(false);
      }
    }
  });

  it('each carries a language and a description', () => {
    for (const repo of repos) {
      expect(repo.language.length).toBeGreaterThan(0);
      expect(repo.blurb.length).toBeGreaterThan(10);
    }
  });
});

describe('roles', () => {
  it('are listed newest first', () => {
    const years = roles.map((r) => Number(r.period.match(/\d{4}/g)?.at(-1)));
    for (let i = 1; i < years.length; i++) {
      expect(years[i - 1]).toBeGreaterThanOrEqual(years[i]);
    }
  });

  it('do not claim availability while a current role is listed', () => {
    const current = roles.some((r) => /now/i.test(r.period));
    if (current) expect(/available/i.test(meta.role)).toBe(false);
  });
});

describe('capabilities', () => {
  it('carry no fabricated chart series', () => {
    for (const cap of capabilities) {
      expect(cap).not.toHaveProperty('chart');
    }
  });

  it('each state a proof line', () => {
    for (const cap of capabilities) {
      expect(cap.proof.length).toBeGreaterThan(10);
    }
  });
});

describe('retrieval corpus', () => {
  it('has unique ids', () => {
    const ids = corpus.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('holds no passport number, address or date of birth', () => {
    const all = corpus.map((c) => c.text).join(' ');
    expect(all).not.toMatch(/V\d{7}/);
    expect(all).not.toMatch(/passport/i);
    expect(all).not.toMatch(/\b\d{6}\b/); // postcode
    expect(all).not.toMatch(/09\/06\/2003/);
  });

  it('publishes the country, never the home town', () => {
    const all = [...corpus.map((c) => c.text), meta.location].join(' ');
    expect(all).not.toMatch(/Kolhapur/i);
    expect(meta.location).toMatch(/India/);
  });

  it('states no citizenship or visa status', () => {
    const all = [...corpus.map((c) => c.text), ...Object.values(meta)].join(' ');
    expect(all).not.toMatch(/citizen/i);
    expect(all).not.toMatch(/sponsorship/i);
    expect(all).not.toMatch(/visa/i);
    expect(all).not.toMatch(/work permit/i);
  });

  it('ties every illustrated section to work that is really on the CV', () => {
    const orgs = new Set(roles.map((r) => r.org));
    for (const section of showcase) {
      // "Every model above" is the one deliberate exception: the training
      // section is about the loop behind all of them, not a single role.
      if (section.org === 'Every model above') continue;
      expect(orgs.has(section.org)).toBe(true);
    }
  });

  it('gives each illustrated section a result worth reading', () => {
    for (const section of showcase) {
      expect(section.result.length).toBeGreaterThan(20);
      expect(section.note.split(/\s+/).length).toBeGreaterThan(25);
    }
  });

  it('gives every passage enough text to embed meaningfully', () => {
    for (const passage of corpus) {
      expect(passage.text.split(/\s+/).length).toBeGreaterThan(12);
    }
  });
});
