<script lang="ts">
  import Cmd from './Cmd.svelte';
  import { meta, repos, roles } from './content';

  /** Two audiences, two first moves — the same shape as Blood's AGENT /
      TERMINAL switch, but the branch here is who is reading. */
  const modes = ['recruiter', 'engineer'] as const;
  let mode: (typeof modes)[number] = 'recruiter';

  const shipped = repos.length;
</script>

<section class="hero" id="top">
  <nav class="bar shell">
    <a class="nav-link" href="#work">work</a>
    <span class="sep">|</span>
    <a class="nav-link" href="#ask">ask</a>
    <span class="sep">|</span>
    <a class="nav-link" href={meta.github} rel="noopener">github</a>
  </nav>

  <div class="shell body">
    <h1 class="wordmark" data-reveal>
      <svg class="glyph" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="6" cy="26" r="4" fill="currentColor" />
        <circle cx="16" cy="16" r="5.5" fill="currentColor" />
        <circle cx="27" cy="7" r="3" fill="currentColor" />
      </svg>
      <span>{meta.wordmark}</span>
    </h1>

    <p class="title" data-reveal>
      <span>{meta.role}</span>
      <span class="rule"></span>
      <span class="where">{meta.location}</span>
    </p>

    <p class="lead" data-reveal>
      an <span class="term">ai/ml engineer</span> who ships models into places
      they have to keep working.<br />
      <span class="term">vision on a live line</span>,
      <span class="term">agents reading markets</span>, and the
      <span class="term">security</span> underneath both.<br />
      no notebooks handed over at the end.
    </p>

    <p class="caveat" data-reveal>
      {roles[0].period}, {roles[0].org}. {roles[0].title.toLowerCase()}.
    </p>

    <div class="switch" data-reveal>
      <div class="tabrow" role="tablist" aria-label="How to reach me">
        {#each modes as m (m)}
          <button
            role="tab"
            type="button"
            aria-selected={mode === m}
            on:click={() => (mode = m)}>{m}</button
          >
        {/each}
      </div>

      {#if mode === 'recruiter'}
        <Cmd value={meta.email} sigil="@" />
      {:else}
        <Cmd value="git clone https://github.com/whileTrueFalse/FORGE.git" />
      {/if}
    </div>

    <div class="row" data-reveal>
      <a class="box" href={meta.github} rel="noopener">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.36 1.09 2.94.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .26.18.58.69.48A10 10 0 0 0 12 2Z"
          />
        </svg>
        <span>Repositories on GitHub</span>
        <span class="num">{shipped}</span>
      </a>
      <a class="go" href="#ask">Ask my CV a question ↗</a>
    </div>
  </div>
</section>

<style>
  /* Flat ground with one soft accent bloom behind the wordmark, and a
     fixed height rather than a full viewport: Blood's hero ends at about
     570px, so the first section is visible without scrolling. */
  .hero {
    position: relative;
    padding-top: clamp(64px, 11vw, 120px);
    padding-bottom: clamp(48px, 7vw, 86px);
    overflow: hidden;
  }

  .hero::before {
    content: '';
    position: absolute;
    inset: -20% 40% 30% -10%;
    z-index: 0;
    pointer-events: none;
    background: radial-gradient(
      50% 50% at 40% 50%,
      rgba(220, 31, 58, 0.17) 0%,
      transparent 70%
    );
  }

  .bar {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    padding-block: 18px;
    z-index: 3;
  }

  .nav-link {
    font-size: var(--fs-sm);
    color: var(--text-3);
    text-decoration: none;
    transition: color var(--t-fast) var(--e-out);
  }

  .nav-link:hover {
    color: var(--text-1);
  }

  .sep {
    color: var(--text-3);
    opacity: 0.5;
  }

  .body {
    position: relative;
    z-index: 2;
  }

  /* Sized to span the page rather than to a comfortable reading size. The
     name is monospace, so its width is predictable: 16 characters at 0.6em
     advance is 9.6em, and the vw figure below is tuned so that plus the
     glyph lands just inside the gutters at every width from a phone to a
     wide display. */
  .wordmark {
    display: flex;
    align-items: center;
    gap: 0.14em;
    margin: 0;
    font-size: clamp(27px, 8.4vw, 148px);
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: -0.025em;
    color: var(--accent-500);
  }

  .glyph {
    width: 0.62em;
    height: 0.62em;
    flex: none;
  }

  /* The role, set as a rule that runs to the right edge so the line carries
     across the full width instead of trailing off after three words. */
  .title {
    display: flex;
    align-items: center;
    gap: var(--s-4);
    margin-top: clamp(14px, 1.6vw, 26px);
    font-size: var(--fs-lg);
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--text-1);
    white-space: nowrap;
  }

  .title .rule {
    flex: 1;
    height: 1px;
    min-width: 20px;
    background: var(--line);
  }

  .title .where {
    font-size: var(--fs-sm);
    letter-spacing: 0.1em;
    color: var(--text-3);
  }

  .lead {
    margin-top: clamp(28px, 4vw, 48px);
    max-width: 62ch;
    font-size: var(--fs-base);
    line-height: 1.75;
  }

  /* Chips sit on their own baseline grid, so the lines need air. */
  .lead :global(.term) {
    line-height: 1.75;
  }

  .caveat {
    margin-top: var(--s-4);
    font-size: var(--fs-sm);
    color: var(--accent-500);
  }

  .switch {
    margin-top: clamp(26px, 4vw, 42px);
    max-width: 66ch;
  }

  .tabrow {
    display: flex;
    gap: var(--s-4);
    margin-bottom: var(--s-3);
  }

  /* Plain text tabs with a rule under the active one — no boxes, no fill. */
  .tabrow button {
    padding: 0 0 7px;
    border: 0;
    border-bottom: 2px solid transparent;
    background: none;
    color: var(--text-3);
    font-size: var(--fs-sm);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
    transition: color var(--t-fast) var(--e-out);
  }

  .tabrow button:hover {
    color: var(--text-1);
  }

  .tabrow button[aria-selected='true'] {
    color: var(--text-1);
    border-bottom-color: var(--accent-fill);
  }

  .row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--s-4);
    margin-top: var(--s-5);
  }

  .box {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    padding: 12px 18px;
    background: var(--surface-2);
    border: 1px solid var(--line-soft);
    color: var(--text-1);
    font-size: var(--fs-sm);
    text-decoration: none;
    transition: border-color var(--t-fast) var(--e-out);
  }

  .box:hover {
    border-color: var(--line);
  }

  .box svg {
    color: var(--accent-500);
  }

  .num {
    color: var(--text-3);
    font-variant-numeric: tabular-nums;
  }

  .go {
    font-size: var(--fs-sm);
    color: var(--accent-500);
    text-decoration: none;
  }

  .go:hover {
    text-decoration: underline;
  }

  @media (max-width: 680px) {
    .lead {
      font-size: var(--fs-sm);
    }

    /* The role, the rule and the location cannot share one no-wrap line at
       phone width — together they are wider than the screen. The location
       moves below, and the rule stays with the role. */
    .title {
      flex-wrap: wrap;
      white-space: normal;
      letter-spacing: 0.12em;
      row-gap: 8px;
    }

    .title .where {
      flex-basis: 100%;
    }
  }
</style>
