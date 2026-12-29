<script lang="ts">
  /**
   * The page's one section template, taken from the reference: a narrow left
   * rail carrying the title and a few lines of prose, and a wide right side
   * where the actual content — a tab strip, a caption and a large visual —
   * does the work. The ratio matters more than any of the styling: the rail is
   * roughly a quarter of the width, so the illustration gets the rest.
   */
  export let title: string;
  export let note: string;
  /** Optional quiet link under the rail prose. */
  export let link: { href: string; label: string } | null = null;
  /**
   * Where the work came from. Each figure illustrates something from an
   * actual role, and without the attribution the section reads as a toy
   * rather than as evidence.
   */
  export let credit: { org: string; period: string; result?: string } | null =
    null;
  export let id: string | undefined = undefined;
  /** Caption above the visual. The prompt is the red call to action. */
  export let caption = '';
  export let prompt = '';
  export let tabs: readonly string[] = [];
  export let active = '';
  /** Right-aligned control beside the tabs, e.g. replay. */
  export let action: string | null = null;

  export let onTab: (tab: string) => void = () => {};
  export let onAction: () => void = () => {};
</script>

<section class="sec shell" {id}>
  <div class="rail" data-reveal>
    <h2>{title}</h2>
    {#if credit}
      <p class="credit">
        <span class="org">{credit.org}</span>
        <span class="period">{credit.period}</span>
      </p>
    {/if}
    <p>{note}</p>
    {#if credit?.result}
      <p class="result">{credit.result}</p>
    {/if}
    {#if link}
      <a href={link.href} rel="noopener">{link.label} ↗</a>
    {/if}
  </div>

  <div class="payload">
    {#if tabs.length || action}
      <div class="bar" data-reveal>
        <div class="tabs" role="tablist" aria-label={title}>
          {#each tabs as tab (tab)}
            <button
              role="tab"
              type="button"
              aria-selected={active === tab}
              on:click={() => onTab(tab)}>{tab}</button
            >
          {/each}
        </div>
        {#if action}
          <button class="action" type="button" on:click={onAction}>{action}</button>
        {/if}
      </div>
    {/if}

    {#if caption || prompt}
      <p class="caption" data-reveal>
        {caption}
        {#if prompt}<span class="prompt">▸ {prompt}</span>{/if}
      </p>
    {/if}

    <div class="visual" data-reveal>
      <slot />
    </div>

    {#if $$slots.code}
      <div class="code" data-reveal><slot name="code" /></div>
    {/if}
  </div>
</section>

<style>
  /* The rail scales with the viewport via --lane-w, so it stays in
     proportion to the figure beside it instead of being a fixed sliver on a
     wide screen. */
  .sec {
    display: grid;
    grid-template-columns: var(--lane-w) minmax(0, 1fr);
    gap: clamp(24px, 5vw, 90px);
    padding-block: var(--sec-y);
  }

  .rail h2 {
    font-size: var(--fs-md);
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .rail p {
    margin-top: var(--s-4);
    font-size: var(--fs-sm);
    line-height: 1.75;
    color: var(--text-2);
  }

  /* Org and dates sit directly under the title, before the description, so
     the first thing read after the section name is where the work was done. */
  .credit {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin-top: var(--s-2);
    font-size: var(--fs-xs);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .credit .org {
    color: var(--text-1);
  }

  .credit .period {
    color: var(--text-3);
    font-variant-numeric: tabular-nums;
  }

  /* The measured outcome, which is the part a reader is actually judging. */
  .result {
    margin-top: var(--s-4);
    padding-top: var(--s-3);
    border-top: 1px solid var(--line-soft);
    color: var(--accent-500);
  }

  .rail a {
    display: inline-block;
    margin-top: var(--s-5);
    font-size: var(--fs-sm);
    color: var(--accent-500);
    text-decoration: none;
  }

  .rail a:hover {
    text-decoration: underline;
  }

  .payload {
    min-width: 0;
  }

  /* Tabs here are underline-only, not boxed: a boxed strip would compete with
     the visual, which is the thing meant to hold the eye. */
  .bar {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--s-4);
  }

  .tabs {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-4);
    border: 0;
  }

  .tabs button {
    min-height: 30px;
    padding: 0 0 7px;
    border: 0;
    border-bottom: 2px solid var(--line-soft);
    background: transparent;
    color: var(--text-3);
    font-size: var(--fs-sm);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    cursor: pointer;
    transition: color var(--t-fast) var(--e-out);
  }

  .tabs button:hover {
    color: var(--text-1);
  }

  .tabs button[aria-selected='true'] {
    color: var(--text-1);
    border-bottom-color: var(--accent-500);
  }

  .action {
    border: 0;
    background: transparent;
    color: var(--accent-500);
    font-size: var(--fs-sm);
    cursor: pointer;
    padding: 0;
  }

  .action:hover {
    text-decoration: underline;
  }

  .caption {
    margin-top: var(--s-5);
    font-size: var(--fs-sm);
    color: var(--text-2);
  }

  .prompt {
    color: var(--accent-500);
    margin-left: 6px;
  }

  .visual {
    margin-top: var(--s-6);
  }

  .code {
    margin-top: var(--s-6);
  }

  @media (max-width: 900px) {
    .sec {
      grid-template-columns: 1fr;
      gap: var(--s-5);
    }
  }
</style>
