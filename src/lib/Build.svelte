<script lang="ts">
  import { capabilities } from './content';
</script>

<section class="build shell band-alt" id="build">
  <div class="lane">
    <div class="lane-side" data-reveal>
      <h2 class="lane-title">Capability</h2>
      <p class="lane-claim">
        Three things, and the proof that each one has survived contact with a
        real system.
      </p>
      <a class="lane-link" href="#work">the roles behind them ↗</a>
    </div>

    <div class="cards">
    {#each capabilities as cap (cap.index)}
      <article class="card" data-reveal>
        <p class="index">{cap.index}</p>
        <h3>{cap.title}</h3>
        <p class="body">{cap.body}</p>

        <div class="evidence">
          <p class="proof"><span class="proof-tag">proof</span>{cap.proof}</p>

          <ul class="stack">
            {#each cap.stack as item (item)}
              <li>{item}</li>
            {/each}
          </ul>
        </div>
      </article>
      {/each}
    </div>
  </div>
</section>

<style>
  /* tone comes from the band class, not from here */
  .build {
    padding-block: var(--sec-y);
  }

  /* Three cards, stacked as full-width rows rather than tiled.
     Two earlier attempts failed on the same thing: three items never fill a
     two-column grid, so one cell is always empty, and giving a card a
     double-height span to cover it just moves the hole inside the card.
     Each row sizes to its own content, so there is nothing to leave blank. */
  .cards {
    display: grid;
    gap: var(--s-3);
  }

  .card {
    display: grid;
    grid-template-columns: 56px minmax(0, 1.05fr) minmax(0, 1fr);
    gap: var(--s-3) var(--s-5);
    align-items: start;
    background-color: var(--surface-1);
    border: 1px solid var(--line-soft);
    border-radius: var(--r-md);
    padding: clamp(20px, 2.2vw, 30px);
    transition:
      border-color var(--t-fast) var(--e-out),
      background-color var(--t-fast) var(--e-out);
  }

  .card:hover {
    border-color: var(--line);
    background-color: var(--surface-2);
  }

  /* Column 1: the number, held at the top of the row. */
  .index {
    grid-row: 1 / span 2;
    font-size: var(--fs-xs);
    color: var(--accent-500);
    letter-spacing: 0.06em;
    padding-top: 4px;
  }

  /* Column 2: title over body. */
  h3 {
    font-size: clamp(17px, 1.6vw, 22px);
    font-weight: 500;
    letter-spacing: -0.015em;
  }

  .body {
    grid-column: 2;
    color: var(--text-2);
    font-size: var(--fs-sm);
    line-height: 1.65;
    margin-top: 10px;
  }

  /* Column 3: the proof and the stack that backs the claim, alongside it
     rather than below, which is what used to stretch the cards. */
  /* Column 3: the proof and the stack that backs the claim, beside the
     description rather than under it. */
  .evidence {
    grid-column: 3;
    grid-row: 1 / span 2;
    padding-left: var(--s-4);
    border-left: 1px solid var(--line-soft);
  }

  .proof {
    font-size: var(--fs-sm);
  }

  .proof-tag {
    display: block;
    margin-bottom: 6px;
    font-size: var(--fs-xs);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--accent-500);
  }

  .stack {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 16px 0 0;
    padding: 0;
  }

  .stack li {
    font-size: var(--fs-xs);
    color: var(--muted);
    border: 1px solid var(--line-soft);
    border-radius: var(--r-pill);
    padding: 4px 11px;
  }

  /* Below this the three columns stop fitting, so the row unfolds into a
     single stack and the evidence rule moves to the top of its block. */
  @media (max-width: 860px) {
    .card {
      grid-template-columns: 34px minmax(0, 1fr);
    }

    .body,
    .evidence {
      grid-column: 2;
    }

    .evidence {
      grid-row: auto;
      padding: 16px 0 0;
      border-left: 0;
      border-top: 1px solid var(--line-soft);
    }

    .index {
      grid-row: 1;
    }
  }
</style>
