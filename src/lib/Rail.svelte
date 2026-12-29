<script lang="ts">
  import { onMount } from 'svelte';
  import { scrollTo } from './scroll';
  import { tick } from './sound';

  const sections = [
    { id: 'top', label: 'Top' },
    { id: 'work', label: 'Work' },
    { id: 'vision', label: 'Detection' },
    { id: 'network', label: 'Grading' },
    { id: 'compute', label: 'Serving' },
    { id: 'training', label: 'Training' },
    { id: 'ask', label: 'Ask' },
    { id: 'build', label: 'Build' },
    { id: 'pipeline', label: 'Pipeline' },
    { id: 'faq', label: 'Questions' },
    { id: 'contact', label: 'Contact' },
  ];

  let active = 'top';

  function go(id: string) {
    tick(700);
    scrollTo(`#${id}`);
    // deep link without the browser jumping the scroll position
    history.replaceState(null, '', `#${id}`);
  }

  onMount(() => {
    const seen = new Map<string, number>();

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          seen.set(entry.target.id, entry.intersectionRatio);
        }
        let best = active;
        let bestRatio = -1;
        for (const [id, ratio] of seen) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            best = id;
          }
        }
        if (bestRatio > 0) active = best;
      },
      { threshold: [0, 0.2, 0.5, 0.8], rootMargin: '-45% 0px -45% 0px' },
    );

    for (const section of sections) {
      const el = document.getElementById(section.id);
      if (el) io.observe(el);
    }

    return () => io.disconnect();
  });
</script>

<nav class="railnav" aria-label="Sections">
  <ul>
    {#each sections as section (section.id)}
      <li>
        <button
          class:on={active === section.id}
          aria-current={active === section.id ? 'true' : undefined}
          on:click={() => go(section.id)}
        >
          <span class="label">{section.label}</span>
          <span class="tick" aria-hidden="true"></span>
        </button>
      </li>
    {/each}
  </ul>
</nav>

<style>
  .railnav {
    position: fixed;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    z-index: 35;
    padding: var(--s-3) var(--s-4) var(--s-3) var(--s-3);
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 2px;
  }

  button {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    width: 100%;
    min-height: 28px;
    padding: 2px 0;
    background: none;
    border: 0;
    cursor: pointer;
    color: var(--text-3);
    font-size: var(--fs-xs);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    transition: color var(--t-fast) var(--e-out);
  }

  .label {
    opacity: 0;
    transform: translateX(6px);
    transition:
      opacity var(--t-fast) var(--e-out),
      transform var(--t-fast) var(--e-out);
  }

  .tick {
    display: block;
    width: 18px;
    height: 1px;
    background: currentColor;
    transition:
      width var(--t-base) var(--e-out),
      background var(--t-fast) var(--e-out);
  }

  button:hover,
  button:focus-visible {
    color: var(--text-1);
  }

  .railnav:hover .label,
  button:focus-visible .label {
    opacity: 1;
    transform: translateX(0);
  }

  button.on {
    color: var(--accent-500);
  }

  button.on .tick {
    width: 30px;
  }

  /* a floating rail would crowd a phone; the palette covers it there */
  @media (max-width: 900px) {
    .railnav {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .label {
      transition: none;
    }
  }
</style>
