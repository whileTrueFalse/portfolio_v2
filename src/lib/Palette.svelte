<script lang="ts">
  import { onMount } from 'svelte';
  import { meta } from './content';
  import { scrollTo } from './scroll';
  import { isMuted, setMuted, tick } from './sound';

  type Command = {
    id: string;
    label: string;
    hint: string;
    run: () => void;
  };

  let open = false;
  let query = '';
  let active = 0;
  let input: HTMLInputElement;
  let muted = false;

  const go = (sel: string) => () => {
    open = false;
    scrollTo(sel);
  };

  const commands: Command[] = [
    { id: 'work', label: 'Work', hint: 'Five roles since 2024', run: go('#work') },
    { id: 'vision', label: 'Detection', hint: 'Grain on a live line, Sofueled', run: go('#vision') },
    { id: 'network', label: 'Grading', hint: 'The classifier after the detector', run: go('#network') },
    { id: 'compute', label: 'Serving', hint: 'Retrieval, and where it runs', run: go('#compute') },
    { id: 'training', label: 'Training', hint: 'A real run, in your browser', run: go('#training') },
    { id: 'ask', label: 'Ask my work', hint: 'Retrieval over the CV, in-browser', run: go('#ask') },
    { id: 'build', label: 'What I can build', hint: 'Models, agents, security', run: go('#build') },
    { id: 'pipeline', label: 'Pipeline builder', hint: 'Compose what you need', run: go('#pipeline') },
    { id: 'forge', label: 'Forge', hint: 'Sandbox for coding agents', run: go('#work') },
    { id: 'questions', label: 'Questions', hint: 'How I work', run: go('#faq') },
    { id: 'contact', label: 'Contact', hint: 'Get in touch', run: go('#contact') },
    {
      id: 'email',
      label: 'Email Samarth',
      hint: meta.email,
      run: () => {
        open = false;
        window.location.href = `mailto:${meta.email}`;
      },
    },
    {
      id: 'github',
      label: 'Open GitHub',
      hint: 'whileTrueFalse',
      run: () => {
        open = false;
        window.open(meta.github, '_blank', 'noopener');
      },
    },
    {
      id: 'sound',
      label: 'Toggle sound',
      hint: 'Interface ticks',
      run: () => {
        muted = !muted;
        setMuted(muted);
        tick(500);
      },
    },
    {
      id: 'top',
      label: 'Back to top',
      hint: 'Start again',
      run: go('#top'),
    },
  ];

  $: results = commands.filter((c) =>
    (c.label + ' ' + c.hint + ' ' + c.id)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  $: if (active >= results.length) active = Math.max(0, results.length - 1);

  let returnFocus: HTMLElement | null = null;

  function show() {
    returnFocus = document.activeElement as HTMLElement | null;
    open = true;
    query = '';
    active = 0;
    tick(820);
    queueMicrotask(() => input?.focus());
  }

  function close() {
    open = false;
    returnFocus?.focus();
  }

  function onKey(event: KeyboardEvent) {
    const target = event.target as HTMLElement | null;
    const typing =
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target?.isContentEditable;

    if (!open && !typing && (event.key === '/' || (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)))) {
      event.preventDefault();
      show();
      return;
    }

    if (!open) return;

    if (event.key === 'Escape') {
      close();
    } else if (event.key === 'Tab') {
      // a dialog should hold focus rather than let it wander behind the scrim
      event.preventDefault();
      active = event.shiftKey
        ? Math.max(active - 1, 0)
        : Math.min(active + 1, results.length - 1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      active = Math.min(active + 1, results.length - 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      active = Math.max(active - 1, 0);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      results[active]?.run();
    }
  }

  onMount(() => {
    muted = isMuted();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
</script>

<button class="launcher" on:click={show} aria-label="Open command palette">
  <kbd>/</kbd><span class="word">commands</span>
</button>

{#if open}
  <div
    class="scrim"
    role="presentation"
    on:click={(event) => {
      if (event.target === event.currentTarget) close();
    }}
  >
    <div class="panel" role="dialog" aria-modal="true" aria-label="Commands">
      <label class="field-label" for="palette-input">Jump to a section</label>
      <input
        id="palette-input"
        bind:this={input}
        bind:value={query}
        placeholder="work, ask, pipeline, contact"
      />
      <ul>
        {#each results as cmd, i (cmd.id)}
          <li>
            <button
              class:active={i === active}
              on:mouseenter={() => (active = i)}
              on:click={cmd.run}
            >
              <span class="label">{cmd.label}</span>
              <span class="hint">{cmd.hint}</span>
            </button>
          </li>
        {:else}
          <li class="none">
            Nothing matches that. Try work, ask, pipeline or contact.
          </li>
        {/each}
      </ul>
      <footer>
        <span>↑↓ to move</span><span>↵ to run</span><span>esc to close</span>
      </footer>
    </div>
  </div>
{/if}

<style>
  .launcher {
    position: fixed;
    right: clamp(14px, 2vw, 26px);
    bottom: clamp(14px, 2vw, 26px);
    z-index: 40;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(12, 12, 12, 0.76);
    backdrop-filter: blur(8px);
    color: var(--text);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    padding: 9px 16px 9px 10px;
    font-size: var(--fs-sm);
    cursor: pointer;
  }

  .launcher:hover {
    border-color: var(--text);
  }

  /* on a phone it would sit on top of the wordmark */
  @media (max-width: 720px) {
    .launcher {
      padding: 9px;
      gap: 0;
    }
    .launcher .word {
      display: none;
    }
  }

  kbd {
    font: inherit;
    border: 1px solid var(--line);
    border-radius: var(--r-sm);
    padding: 1px 7px;
    color: var(--muted);
  }

  .scrim {
    position: fixed;
    inset: 0;
    z-index: 60;
    background: rgba(5, 5, 5, 0.6);
    backdrop-filter: blur(6px);
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: clamp(60px, 14vh, 160px) 16px 16px;
  }

  .panel {
    width: min(560px, 100%);
    background: #121212;
    border: 1px solid var(--line);
    border-radius: var(--r-sm);
    overflow: hidden;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6);
  }

  .field-label {
    display: block;
    padding: 14px 20px 0;
    font-size: var(--fs-xs);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-3);
  }

  input {
    width: 100%;
    background: transparent;
    border: 0;
    border-bottom: 1px solid var(--line-soft);
    color: var(--text-1);
    font: inherit;
    font-size: var(--fs-base);
    padding: 8px 20px 16px;
    outline: none;
  }

  input::placeholder {
    color: var(--muted);
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 8px;
    max-height: 46vh;
    overflow-y: auto;
  }

  ul button {
    width: 100%;
    min-height: var(--control);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    background: transparent;
    border: 0;
    border-radius: var(--r-sm);
    padding: 10px 13px;
    color: var(--text);
    font-size: var(--fs-base);
    text-align: left;
    cursor: pointer;
  }

  ul button.active {
    background: var(--accent-wash);
    color: var(--orange);
  }

  .hint {
    font-size: var(--fs-sm);
    color: var(--muted);
    white-space: nowrap;
  }

  .none {
    padding: 14px;
    color: var(--muted);
    font-size: var(--fs-base);
  }

  footer {
    display: flex;
    gap: 16px;
    padding: 11px 18px;
    border-top: 1px solid var(--line-soft);
    font-size: var(--fs-xs);
    color: var(--muted);
  }
</style>
