<script lang="ts">
  import { corpus } from './corpus';
  import { meta } from './content';
  import {
    MODEL,
    backend,
    cosine,
    embed,
    keywordScore,
    loadModel,
    project,
    type Progress,
  } from './embed';
  import { tick } from './sound';
  import { createEventDispatcher } from 'svelte';

  /** The compute illustration further up reads these, so it can show figures
      measured on this machine rather than ones I chose. */
  const dispatch = createEventDispatcher<{
    telemetry: {
      backend: string;
      embedMs: number;
      queryMs: number;
      passages: number;
    };
  }>();

  type Hit ={ id: string; title: string; source: string; text: string; score: number };

  let state: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
  let progress: Progress = { label: '', percent: 0 };
  let query = '';
  let hits: Hit[] = [];
  let vectors: number[][] = [];
  let flat: Array<[number, number]> = [];
  let queryPoint: [number, number] | null = null;
  let loadMs = 0;
  let embedMs = 0;
  let queryMs = 0;
  let device = '';
  let failure = '';

  const samples = [
    'Does he have computer vision experience?',
    'Show me the RAG work',
    'Can he handle security as well as models?',
    'What is he doing right now?',
  ];

  async function start() {
    if (state === 'loading' || state === 'ready') return;
    state = 'loading';
    tick(820);
    const t0 = performance.now();

    try {
      await loadModel((p) => (progress = p));
      loadMs = Math.round(performance.now() - t0);
      device = backend;

      progress = { label: 'Embedding passages', percent: 100 };
      const t1 = performance.now();
      vectors = await embed(corpus.map((c) => `${c.title}. ${c.text}`));
      embedMs = Math.round(performance.now() - t1);

      flat = project(vectors);
      state = 'ready';
      dispatch('telemetry', {
        backend: device,
        embedMs,
        queryMs,
        passages: corpus.length,
      });
      if (query.trim()) void run();
    } catch (error) {
      failure = error instanceof Error ? error.message : String(error);
      state = 'failed';
    }
  }

  async function run() {
    const q = query.trim();
    if (!q) {
      hits = [];
      queryPoint = null;
      return;
    }

    if (state === 'failed' || state === 'idle') {
      hits = corpus
        .map((c) => ({ ...c, score: keywordScore(q, `${c.title} ${c.text}`) }))
        .filter((h) => h.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
      return;
    }

    if (state !== 'ready') return;

    const t0 = performance.now();
    const [qv] = await embed([q]);
    queryMs = Math.round(performance.now() - t0);
    dispatch('telemetry', {
      backend: device,
      embedMs,
      queryMs,
      passages: corpus.length,
    });

    hits = corpus
      .map((c, i) => ({ ...c, score: cosine(qv, vectors[i]) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const all = project([...vectors, qv]);
    flat = all.slice(0, vectors.length);
    queryPoint = all[all.length - 1];
  }

  function ask(text: string) {
    query = text;
    tick(680);
    if (state === 'idle') void start().then(run);
    else void run();
  }

  function submit(event: Event) {
    event.preventDefault();
    if (state === 'idle') void start().then(run);
    else void run();
  }
</script>

<section class="ask shell band" id="ask">
  <div class="lane">
    <div class="lane-side" data-reveal>
      <h2 class="lane-title">Retrieval</h2>
      <p class="lane-claim">
        A real <span class="term">sentence-transformer</span> loads into your browser,
        embeds every passage of my CV and ranks your question by
        <span class="term">cosine similarity</span>. No server, no API key.
      </p>
      <a class="lane-link" href={meta.github} rel="noopener">the code ↗</a>
    </div>

    <div class="grid">
    <div class="left">
      <form on:submit={submit}>
        <label class="field-label" for="ask-input">Your question</label>
        <input
          id="ask-input"
          bind:value={query}
          placeholder="What has he actually shipped?"
        />
        <button class="btn solid submit" type="submit">
          {state === 'idle' ? 'Load model and ask' : 'Ask'}<span class="arrow"></span>
        </button>
      </form>

      <div class="samples">
        {#each samples as sample (sample)}
          <button class="chip" on:click={() => ask(sample)}>{sample}</button>
        {/each}
      </div>

      <dl class="telemetry">
        <div>
          <dt>Model</dt>
          <dd>{MODEL.split('/')[1].replace('all-', '')}</dd>
        </div>
        <div>
          <dt>Backend</dt>
          <dd>{device || (state === 'loading' ? 'starting' : 'not loaded')}</dd>
        </div>
        <div>
          <dt>Load</dt>
          <dd>{loadMs ? `${loadMs} ms` : '—'}</dd>
        </div>
        <div>
          <dt>Embed {corpus.length}</dt>
          <dd>{embedMs ? `${embedMs} ms` : '—'}</dd>
        </div>
        <div>
          <dt>Query</dt>
          <dd>{queryMs ? `${queryMs} ms` : '—'}</dd>
        </div>
      </dl>

      {#if state === 'loading'}
        <p class="status">
          {progress.label}
          <span class="bar"><i style={`width:${Math.round(progress.percent)}%`}></i></span>
        </p>
        <p class="fine">First run downloads about 25 MB of weights, then caches them.</p>
      {:else if state === 'failed'}
        <p class="status warn">
          The model could not load here, so results fall back to keyword
          matching. {failure}
        </p>
      {/if}
    </div>

    <div class="right">
      <div class="map dots" aria-hidden="true">
        {#each flat as [x, y], i (corpus[i].id)}
          <span
            class="node"
            class:hit={hits.some((h) => h.id === corpus[i].id)}
            style={`left:${50 + x * 42}%; top:${50 + y * 42}%`}
          ></span>
        {/each}
        {#if queryPoint}
          <span
            class="node query"
            style={`left:${50 + queryPoint[0] * 42}%; top:${50 + queryPoint[1] * 42}%`}
          ></span>
        {/if}
        <p class="map-label">
          {flat.length ? 'Passage embeddings, projected to two dimensions' : 'Embedding space appears once the model loads'}
        </p>
      </div>

      <div class="hits">
        {#each hits as hit (hit.id)}
          <article>
            <div class="hit-head">
              <span class="hit-title">{hit.title}</span>
              <span class="hit-score">cos {hit.score.toFixed(3)}</span>
            </div>
            <div class="score-bar stipple"><i style={`width:${Math.max(4, hit.score * 100)}%`}></i></div>
            <p class="hit-source">{hit.source}</p>
            <p class="hit-text">{hit.text}</p>
          </article>
        {:else}
          <p class="empty">
            Ask something, or pick one of the questions above. You get the
            passages themselves and their similarity scores, not a generated
            answer, so nothing here can be invented.
          </p>
        {/each}
      </div>
    </div>
    </div>
  </div>
</section>

<style>
  .ask {
    padding-block: var(--sec-y);
  }

  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: clamp(18px, 2.5vw, 40px);
    align-items: start;
  }

  /* One column. Side by side, the button's own width left the input about
     100px wide inside the lane's left track. */
  form {
    display: grid;
    gap: 8px;
  }

  .field-label {
    font-size: var(--fs-xs);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-3);
    margin-bottom: 2px;
  }

  input {
    min-width: 0;
    background: var(--surface-2);
    border: 1px solid var(--line);
    color: var(--text-1);
    font: inherit;
    /* Must stay at 16px or above: iOS Safari zooms the page when you focus
       an input smaller than that, and the zoom never comes back. --fs-base
       is set above 16, so the token is safe here. */
    font-size: var(--fs-base);
    padding: 12px 14px;
    outline: none;
  }

  input:focus {
    border-color: var(--accent-500);
  }

  input::placeholder {
    color: var(--text-3);
  }

  .submit {
    justify-self: start;
  }

  .samples {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
    margin-top: 14px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    min-height: 34px;
    background: transparent;
    color: var(--text-2);
    border: 1px solid var(--line-soft);
    border-radius: var(--r-pill);
    padding: 0 16px;
    font-size: var(--fs-sm);
    cursor: pointer;
    text-align: left;
    transition:
      color var(--t-fast) var(--e-out),
      border-color var(--t-fast) var(--e-out);
  }

  .chip:hover {
    color: var(--text-1);
    border-color: var(--text-1);
  }

  .telemetry {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(76px, 1fr));
    gap: 14px 12px;
    margin: 26px 0 0;
    padding-top: 20px;
    border-top: 1px solid var(--line-soft);
  }

  dt {
    font-size: var(--fs-xs);
    color: var(--muted);
    letter-spacing: 0.04em;
  }

  dd {
    margin: 4px 0 0;
    font-size: var(--fs-sm);
    font-variant-numeric: tabular-nums;
  }

  .status {
    margin-top: 18px;
    font-size: var(--fs-base);
    color: var(--muted);
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .status.warn {
    color: var(--orange);
    display: block;
  }

  .bar {
    flex: 1;
    height: 3px;
    background: var(--line-soft);
    border-radius: 2px;
    overflow: hidden;
  }

  .bar i {
    display: block;
    height: 100%;
    background: var(--orange);
    transition: width 0.2s ease;
  }

  .fine {
    margin-top: 8px;
    font-size: var(--fs-sm);
    color: var(--muted);
  }

  .map {
    position: relative;
    height: clamp(180px, 24vw, 260px);
    background-color: var(--panel);
    border: 1px solid var(--line-soft);
    border-radius: var(--r-sm);
    overflow: hidden;
  }

  .node {
    position: absolute;
    width: 9px;
    height: 9px;
    margin: -4.5px 0 0 -4.5px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.34);
    transition:
      background 0.3s ease,
      transform 0.3s ease;
  }

  .node.hit {
    background: #fff;
    transform: scale(1.3);
  }

  .node.query {
    width: 16px;
    height: 16px;
    margin: -8px 0 0 -8px;
    background: transparent;
    border: 2px solid var(--orange);
  }

  .map-label {
    position: absolute;
    left: 14px;
    bottom: 12px;
    font-size: var(--fs-xs);
    color: var(--muted);
    max-width: 70%;
  }

  /* reserved so results appearing does not shove the page around (skill §3) */
  .hits {
    display: grid;
    gap: 10px;
    margin-top: 10px;
    min-height: 220px;
    align-content: start;
  }

  .hits article {
    background: var(--panel);
    border: 1px solid var(--line-soft);
    border-radius: var(--r-sm);
    padding: 18px 20px;
  }

  .hit-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 14px;
  }

  .hit-title {
    font-size: var(--fs-md);
    font-weight: 500;
  }

  .hit-score {
    font-size: var(--fs-sm);
    color: var(--orange);
    font-variant-numeric: tabular-nums;
  }

  .score-bar {
    height: 8px;
    margin: 10px 0;
  }

  .hit-source {
    font-size: var(--fs-sm);
    color: var(--muted);
  }

  .hit-text {
    font-size: var(--fs-base);
    color: var(--text-2);
    margin-top: 8px;
  }

  .empty {
    background: var(--panel);
    border: 1px solid var(--line-soft);
    border-radius: var(--r-sm);
    padding: 20px;
    color: var(--muted);
    font-size: var(--fs-base);
  }

  @media (max-width: 980px) {
    .grid {
      grid-template-columns: 1fr;
    }
  }
</style>
