<script lang="ts">
  export let value: string;
  export let sigil = '$';
  export let label = 'copy';

  let state: 'idle' | 'done' | 'fail' = 'idle';
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function copy() {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(value);
      state = 'done';
    } catch {
      // Clipboard is blocked in some contexts; say so rather than lying.
      state = 'fail';
    }
    timer = setTimeout(() => (state = 'idle'), 1600);
  }
</script>

<div class="cmd">
  <code><span class="sigil" aria-hidden="true">{sigil}</span>{value}</code>
  <button
    type="button"
    class:done={state === 'done'}
    on:click={copy}
    aria-label="Copy {value} to clipboard"
  >
    {state === 'done' ? 'copied' : state === 'fail' ? 'blocked' : label}
  </button>
</div>
