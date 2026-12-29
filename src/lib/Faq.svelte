<script lang="ts">
  import { faqs } from './content';
</script>

<section class="faq shell band-alt" id="faq">
  <div class="lane">
    <div class="lane-side" data-reveal>
      <h2 class="lane-title">Questions</h2>
      <p class="lane-claim">The four I get asked most, answered straight.</p>
    </div>

    <div class="list">
      {#each faqs as item, i (item.q)}
        <details data-reveal open={i === 0}>
          <summary>
            <span>{item.q}</span>
            <span class="plus" aria-hidden="true"></span>
          </summary>
          <p>{item.a}</p>
        </details>
      {/each}
    </div>
  </div>
</section>

<style>
  .faq {
    padding-block: var(--sec-y);
  }

  .list {
    border-top: 1px solid var(--line-soft);
  }

  details {
    border-bottom: 1px solid var(--line-soft);
  }

  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 16px 2px;
    cursor: pointer;
    list-style: none;
    font-size: var(--fs-base);
    font-weight: 500;
    transition: color 0.2s ease;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary:hover {
    color: var(--orange);
  }

  .plus {
    position: relative;
    width: 15px;
    height: 15px;
    flex: none;
  }

  .plus::before,
  .plus::after {
    content: '';
    position: absolute;
    inset: 50% 0 auto 0;
    height: 1.5px;
    background: currentColor;
  }

  .plus::after {
    transform: rotate(90deg);
    transition: transform 0.25s ease;
  }

  details[open] .plus::after {
    transform: rotate(0deg);
  }

  details p {
    color: var(--text-2);
    font-size: var(--fs-sm);
    line-height: 1.7;
    max-width: 68ch;
    padding: 0 2px 20px;
  }
</style>
