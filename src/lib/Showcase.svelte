<script lang="ts">
  import Section from './Section.svelte';
  import NeuronViz from './NeuronViz.svelte';
  import GpuViz from './GpuViz.svelte';
  import GrainViz from './GrainViz.svelte';
  import TrainViz from './TrainViz.svelte';
  import { showcase } from './content';

  /**
   * The four illustrated sections, in the order the work actually happens:
   * find the grain, grade it, serve a model, and the training loop underneath
   * all of it. Each one carries the role it came from, so a figure reads as
   * evidence for a line on the CV rather than as a demo for its own sake.
   */

  export let backend = '';
  export let embedMs = 0;
  export let queryMs = 0;
  export let passages = 0;

  const by = (id: string) => showcase.find((s) => s.id === id)!;
  const vision = by('vision');
  const network = by('network');
  const compute = by('compute');
  const training = by('training');

  /* Hoisted out of the markup: a TypeScript `as` cast inside a template
     expression collides with Svelte's own `as` keyword and fails to parse. */
  type GpuTab = 'WEBGPU' | 'WASM';
  const gpuTabs: readonly GpuTab[] = ['WEBGPU', 'WASM'];
  let gpuTab: GpuTab = 'WEBGPU';
  const setGpuTab = (t: string) => (gpuTab = t === 'WASM' ? 'WASM' : 'WEBGPU');

  type GrainTab = 'GOOD LIGHT' | 'LOW LIGHT';
  const grainTabs: readonly GrainTab[] = ['GOOD LIGHT', 'LOW LIGHT'];
  let grainTab: GrainTab = 'GOOD LIGHT';

  let train: TrainViz;
</script>

<div class="showcase">
  <Section
    id={vision.id}
    title={vision.title}
    credit={{ org: vision.org, period: vision.period, result: vision.result }}
    note={vision.note}
    caption={vision.caption}
    prompt={vision.prompt}
    link={{ href: '#work', label: 'the role' }}
  >
    <div class="tabs-inline">
      {#each grainTabs as tab (tab)}
        <button
          type="button"
          class:on={grainTab === tab}
          on:click={() => (grainTab = tab)}>{tab}</button
        >
      {/each}
    </div>
    <GrainViz active={grainTab} />
  </Section>

  <Section
    id={network.id}
    title={network.title}
    credit={{ org: network.org, period: network.period, result: network.result }}
    note={network.note}
    caption={network.caption}
    prompt={network.prompt}
  >
    <NeuronViz />
  </Section>

  <Section
    id={compute.id}
    title={compute.title}
    credit={{ org: compute.org, period: compute.period, result: compute.result }}
    note={compute.note}
    caption={compute.caption}
    prompt={compute.prompt}
    tabs={gpuTabs}
    active={gpuTab}
    onTab={setGpuTab}
    link={{ href: '#ask', label: 'run it yourself' }}
  >
    <GpuViz active={gpuTab} {backend} {embedMs} {queryMs} {passages} />
  </Section>

  <Section
    id={training.id}
    title={training.title}
    credit={{
      org: training.org,
      period: training.period,
      result: training.result,
    }}
    note={training.note}
    caption={training.caption}
    prompt={training.prompt}
    action="replay"
    onAction={() => train?.replay()}
  >
    <TrainViz bind:this={train} />
  </Section>
</div>

<style>
  /* Alternating ground, so four tall illustrated sections do not read as one
     endless field. */
  .showcase > :global(section:nth-child(odd)) {
    background-color: var(--surface-0);
  }

  .showcase > :global(section:nth-child(even)) {
    background-color: var(--surface-1);
  }

  .showcase > :global(section) {
    position: relative;
  }

  .showcase > :global(section + section)::before {
    content: '';
    position: absolute;
    inset: 0 0 auto 0;
    height: 1px;
    background: var(--line-soft);
  }

  /* The detection section carries its tabs beside the figure rather than in
     the shell's bar, because the caption above already explains the pairing. */
  .tabs-inline {
    display: flex;
    gap: var(--s-4);
    margin-bottom: var(--s-4);
  }

  .tabs-inline button {
    border: 0;
    border-bottom: 2px solid var(--line-soft);
    background: transparent;
    color: var(--text-3);
    font-size: var(--fs-sm);
    letter-spacing: 0.1em;
    padding: 0 0 7px;
    cursor: pointer;
    transition: color var(--t-fast) var(--e-out);
  }

  .tabs-inline button:hover {
    color: var(--text-1);
  }

  .tabs-inline button.on {
    color: var(--text-1);
    border-bottom-color: var(--accent-500);
  }
</style>
