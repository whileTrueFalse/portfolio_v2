<script lang="ts">
  import { clients, meta, project, repos, roles } from './content';

  /** Shared scale so the bars compare against each other, not themselves. */
  const maxKb = Math.max(...repos.map((r) => r.sizeKb));

  const views = ['policy', 'diff', 'approve'] as const;
  let active: (typeof views)[number] = 'policy';
</script>

<section class="work shell band" id="work">
  <div class="lane">
    <div class="lane-side" data-reveal>
      <h2 class="lane-title">Work</h2>
      <p class="lane-claim">
        Five roles since 2024 — security first, then vision, then agents.
      </p>
      <ul class="orgs">
        {#each clients as client (client)}
          <li>{client}</li>
        {/each}
      </ul>
      <a class="lane-link" href="#ask">ask it a question ↗</a>
    </div>
    <div class="lane-main">

  <ul class="roles">
    {#each roles as role, i (role.period)}
      <li class="role" data-reveal>
        <span class="num">{String(i + 1).padStart(2, '0')}</span>
        <span class="period">{role.period}</span>
        <span class="org">
          <span>{role.org}</span>
          <span>{role.place}</span>
        </span>
        <span class="main">
          <span class="title">{role.title}</span>
          <span class="body">{role.body}</span>
        </span>
      </li>
    {/each}
  </ul>

  <article class="project" data-reveal>
    <div>
      <p class="index">{project.tag}</p>
      <h3>{project.name}</h3>
      <p class="pbody">{project.body}</p>
      <ul class="stack">
        {#each project.stack as item (item)}
          <li>{item}</li>
        {/each}
      </ul>
    </div>
    <div class="panel">
      <div class="tabs" role="tablist" aria-label="Forge output">
        {#each views as view (view)}
          <button
            role="tab"
            type="button"
            aria-selected={active === view}
            on:click={() => (active = view)}>{view}</button
          >
        {/each}
      </div>

      {#if active === 'policy'}
        <pre class="console"><span class="prompt">$ forge run "clean up inactive customers"</span>
<span class="ok">allowed</span>  SELECT id, last_login FROM customers WHERE active = 0
<span class="no">blocked</span>  SELECT * FROM customers
<span class="no">blocked</span>  UPDATE orders SET status = 'void'
<span class="no">blocked</span>  POST https://unknown-host.example/upload</pre>
      {:else if active === 'diff'}
        <pre class="console"><span class="prompt">$ forge diff</span>
<span class="no">- </span> customers.active = 0        1,284 rows
<span class="ok">+ </span> customers.archived = true   1,284 rows
<span class="ok">+ </span> customers.archived_at      set to run timestamp
        orders                     <span class="ok">untouched</span></pre>
      {:else}
        <pre class="console"><span class="prompt">$ forge approve --dry-run</span>
        scope      customers only
        reversible yes, archive flag not a delete
        approver   human, required
<span class="ok">ready</span>   nothing applied until someone signs it off</pre>
      {/if}
    </div>
  </article>

  <div class="repos" data-reveal>
    <div class="repos-head">
      <h3>Code you can read</h3>
      <a class="all" href={meta.github} rel="noopener">All repositories</a>
    </div>
    <ul>
      {#each repos as repo (repo.name)}
        <li>
          <a href={repo.url} rel="noopener">
            <span class="r-top">
              <span class="r-name">{repo.name}</span>
              <span class="r-lang">{repo.language}</span>
            </span>
            <span class="r-blurb">{repo.blurb}</span>
            <span class="r-size">
              <span class="r-track stipple">
                <i style={`width:${(repo.sizeKb / maxKb) * 100}%`}></i>
              </span>
              <span class="r-kb">{repo.sizeKb >= 1000
                  ? `${(repo.sizeKb / 1024).toFixed(1)} MB`
                  : `${repo.sizeKb} KB`}</span>
            </span>
          </a>
        </li>
      {/each}
    </ul>
  </div>
    </div>
  </div>
</section>

<style>
  .work {
    padding-block: var(--sec-y);
  }

  .lane-main {
    min-width: 0;
  }

  .orgs {
    list-style: none;
    margin: var(--s-3) 0 0;
    padding: 0;
    font-size: var(--fs-xs);
    line-height: 1.9;
    color: var(--text-3);
  }

  .roles {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .role {
    position: relative;
    display: grid;
    grid-template-columns: 28px 112px minmax(0, 1fr);
    gap: 4px var(--s-4);
    padding: var(--s-4) var(--s-3);
    margin-inline: calc(var(--s-3) * -1);
    border-top: 1px solid var(--line-soft);
    transition: background var(--t-base) var(--e-out);
  }

  /* accent rule wipes in rather than everything sharing one fade */
  .role::before {
    content: '';
    position: absolute;
    left: 0;
    top: -1px;
    bottom: 0;
    width: 2px;
    background: var(--accent-500);
    transform: scaleY(0);
    transform-origin: top;
    transition: transform var(--t-base) var(--e-out);
  }

  .role:hover::before {
    transform: scaleY(1);
  }

  .num {
    font-size: var(--fs-sm);
    color: var(--text-3);
    font-variant-numeric: tabular-nums;
    padding-top: 8px;
    transition: color var(--t-fast) var(--e-out);
  }

  .role:hover .num {
    color: var(--accent-500);
  }

  .role:last-child {
    border-bottom: 1px solid var(--line-soft);
  }

  .role:hover {
    background: var(--panel);
  }

  .period {
    font-size: var(--fs-xs);
    color: var(--text-3);
    padding-top: 3px;
  }

  .title {
    display: block;
    font-size: var(--fs-base);
    font-weight: 500;
    line-height: 1.3;
    transition: color var(--t-fast) var(--e-out);
  }

  .role:hover .title {
    color: var(--orange);
  }

  /* Capped by characters, not pixels. The row runs the full page width now,
     and without this the description sets as a single 160 character line,
     which is past the point where the eye reliably finds the next one. */
  .body {
    display: block;
    max-width: 92ch;
    color: var(--text-2);
    font-size: var(--fs-sm);
    line-height: 1.65;
    margin-top: 6px;
  }

  /* The org used to be a 200px right-hand column, which squeezed the body
     into a two-word ribbon once the 225px lane took its share of the row.
     It now sits above the title as a quiet line. */
  .org {
    display: flex;
    flex-wrap: wrap;
    gap: 0 10px;
    font-size: var(--fs-xs);
    color: var(--text-3);
    margin-bottom: 4px;
  }

  .num,
  .period {
    grid-row: 1 / span 2;
  }

  .project {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
    gap: clamp(22px, 3vw, 48px);
    margin-top: clamp(40px, 6vw, 80px);
    padding: clamp(22px, 3vw, 40px);
    background-color: var(--panel);
    border: 1px solid var(--line-soft);
    border-radius: var(--r-sm);
  }

  .index {
    font-size: var(--fs-sm);
    color: var(--orange);
    letter-spacing: 0.06em;
  }

  h3 {
    font-size: clamp(24px, 3vw, 40px);
    font-weight: 500;
    letter-spacing: -0.015em;
    line-height: 1;
    margin-top: 10px;
  }

  .pbody {
    color: var(--muted);
    margin-top: 14px;
    max-width: 34em;
  }

  .stack {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 20px 0 0;
    padding: 0;
  }

  .stack li {
    font-size: var(--fs-sm);
    color: var(--muted);
    border: 1px solid var(--line-soft);
    border-radius: var(--r-pill);
    padding: 4px 11px;
  }

  /* The tab strip and console read as one unit, so the border is shared. */
  .panel {
    border: 1px solid var(--line);
    background: var(--surface-0);
    min-width: 0;
  }

  .panel :global(.tabs) {
    border-bottom: 1px solid var(--line);
  }

  .console {
    margin: 0;
    padding: 20px;
    background: var(--surface-0);
    border: 0;
    font-family: inherit;
    font-size: var(--fs-sm);
    line-height: 1.8;
    color: var(--text-1);
    overflow-x: auto;
  }

  .prompt {
    color: var(--accent-500);
  }

  /* real repositories, so the claims above have something to check */
  .repos {
    margin-top: clamp(32px, 5vw, 64px);
  }

  .repos-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--s-4);
    padding-bottom: var(--s-3);
    border-bottom: 1px solid var(--line-soft);
  }

  .repos-head h3 {
    font-size: var(--fs-md);
    font-weight: 500;
    letter-spacing: -0.02em;
  }

  .all {
    font-size: var(--fs-sm);
    color: var(--text-3);
    text-decoration: none;
  }

  .all:hover {
    color: var(--accent-500);
  }

  .repos ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: 1px;
    background: var(--line-soft);
    border-bottom: 1px solid var(--line-soft);
  }

  .repos li {
    background: var(--surface-0);
  }

  .repos a {
    display: block;
    min-height: var(--control);
    padding: var(--s-4) var(--s-3);
    text-decoration: none;
    transition: background var(--t-fast) var(--e-out);
  }

  .repos a:hover {
    background: var(--surface-1);
  }

  .r-top {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--s-3);
  }

  .r-name {
    font-size: var(--fs-base);
    font-weight: 500;
  }

  .repos a:hover .r-name {
    color: var(--accent-500);
  }

  .r-lang {
    font-size: var(--fs-xs);
    color: var(--text-3);
  }

  .r-blurb {
    display: block;
    margin-top: 6px;
    font-size: var(--fs-sm);
    color: var(--text-2);
  }

  /* Repository size, on one shared scale across the five repos. The figures
     are what GitHub reports, so the bars are measurement rather than decor. */
  .r-size {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 12px;
  }

  .r-track {
    flex: 1;
    height: 10px;
  }

  .r-kb {
    font-size: var(--fs-xs);
    color: var(--text-3);
    font-variant-numeric: tabular-nums;
    min-width: 54px;
    text-align: right;
  }

  .ok {
    color: #8fd694;
  }

  .no {
    color: #ff7a5e;
  }

  @media (max-width: 900px) {
    .role {
      grid-template-columns: 44px 1fr;
      gap: 2px var(--s-3);
    }
    .period,
    .main,
    .org {
      grid-column: 2;
    }
    .num {
      grid-row: 1 / span 3;
      grid-column: 1;
    }
    .org {
      text-align: left;
      padding-top: 8px;
    }
    .project {
      grid-template-columns: 1fr;
    }
  }
</style>
