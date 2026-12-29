<script lang="ts">
  import { tick as click } from './sound';

  type Option = { id: string; label: string; tags: string[] };

  const data: Option[] = [
    { id: 'images', label: 'Images or video', tags: ['vision'] },
    { id: 'docs', label: 'Documents', tags: ['nlp', 'rag'] },
    { id: 'market', label: 'Market feeds', tags: ['finance', 'timeseries'] },
    { id: 'tabular', label: 'Tabular records', tags: ['tabular'] },
  ];

  const goals: Option[] = [
    { id: 'classify', label: 'Classify or grade it', tags: ['vision', 'tabular'] },
    { id: 'detect', label: 'Detect objects', tags: ['vision'] },
    { id: 'answer', label: 'Answer questions on it', tags: ['rag', 'nlp'] },
    { id: 'agents', label: 'Let agents act on it', tags: ['agents', 'finance'] },
  ];

  const limits: Option[] = [
    { id: 'realtime', label: 'Real time', tags: ['realtime'] },
    { id: 'onprem', label: 'Stays on our infrastructure', tags: ['security'] },
    { id: 'audited', label: 'Access must be audited', tags: ['security'] },
    { id: 'small', label: 'Small training set', tags: ['transfer'] },
  ];

  const stackFor: Record<string, string[]> = {
    vision: ['YOLOv5', 'CNNs', 'OpenCV', 'PyTorch'],
    nlp: ['spaCy', 'Hugging Face', 'NLTK'],
    rag: ['Vector search', 'RAG pipeline', 'LLM tool calling'],
    agents: ['Multi-agent orchestration', 'Tool calling', 'Guardrails'],
    finance: ['Market data ingest', 'Reinforcement learning'],
    timeseries: ['Forecasting', 'Drift monitoring'],
    tabular: ['scikit-learn', 'Gradient boosting'],
    realtime: ['Streaming inference', 'Batching', 'Latency budget'],
    security: ['MFA', 'IDS/IPS', 'Network hardening', 'Audit logging'],
    transfer: ['Transfer learning', 'Augmentation'],
  };

  const projects = [
    {
      name: 'Grain grading models',
      org: 'Sofueled Media',
      tags: ['vision', 'realtime', 'transfer', 'tabular'],
      line: 'YOLOv5 and CNNs grading rice and wheat on a live line, 30% more efficient.',
    },
    {
      name: 'Finance chatbot on RAG',
      org: 'Kaajori AI',
      tags: ['rag', 'nlp', 'finance', 'timeseries'],
      line: 'Retrieval, LLMs and reinforcement learning at 80% accuracy on live markets.',
    },
    {
      name: 'Multi-agent market assistants',
      org: 'Winbold Data Systems',
      tags: ['agents', 'finance', 'realtime', 'timeseries'],
      line: 'Agents that split the work and hand a human the finished report.',
    },
    {
      name: 'Network hardening',
      org: 'Tutelr',
      tags: ['security'],
      line: 'Assessments, then firewalls, VPNs and IDS/IPS across the org.',
    },
    {
      name: 'Forge',
      org: 'Prototype',
      tags: ['security', 'agents'],
      line: 'A policy engine that blocks what an agent should never run.',
    },
  ];

  type StepKey = 'data' | 'goal' | 'limit';

  const steps: { key: StepKey; n: string; title: string }[] = [
    { key: 'data', n: '01', title: 'What you have' },
    { key: 'goal', n: '02', title: 'What it must do' },
    { key: 'limit', n: '03', title: 'What it must respect' },
  ];

  let picks: Record<StepKey, string | null> = {
    data: null,
    goal: null,
    limit: null,
  };

  function choose(step: StepKey, id: string) {
    picks[step] = picks[step] === id ? null : id;
    picks = picks;
    click(picks[step] ? 680 : 420);
  }

  function optionsFor(step: StepKey): Option[] {
    return step === 'data' ? data : step === 'goal' ? goals : limits;
  }

  $: chosen = steps
    .map((step) => optionsFor(step.key).find((o) => o.id === picks[step.key]))
    .filter((o): o is Option => Boolean(o));

  $: tags = Array.from(new Set(chosen.flatMap((o) => o.tags)));

  $: stack = Array.from(new Set(tags.flatMap((t) => stackFor[t] ?? [])));

  $: ranked = projects
    .map((p) => ({ p, score: p.tags.filter((t) => tags.includes(t)).length }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  $: match = ranked[0]?.p ?? null;
  $: count = chosen.length;
</script>

<section class="pipe shell band" id="pipeline">
  <div class="lane">
    <div class="lane-side" data-reveal>
      <h2 class="lane-title">Scope it</h2>
      <p class="lane-claim">
        Pick what you have, what it has to do, and what it has to respect. The
        stack and the nearest thing I have shipped appear as you choose.
      </p>
    </div>

    <div class="grid">
    <div class="steps">
      {#each steps as step (step.key)}
        <div class="step">
          <p class="step-head">
            <span class="n">{step.n}</span>{step.title}
          </p>
          <div class="chips">
            {#each optionsFor(step.key) as opt (opt.id)}
              <button
                class="chip"
                class:on={picks[step.key] === opt.id}
                on:click={() => choose(step.key, opt.id)}
                aria-pressed={picks[step.key] === opt.id}
              >
                {opt.label}
              </button>
            {/each}
          </div>
        </div>
      {/each}
    </div>

    <aside class="out dots" aria-live="polite">
      <p class="count">{count}<span>/3 chosen</span></p>

      {#if count === 0}
        <p class="empty">
          Nothing picked yet. Start with what you have — images, documents,
          market feeds or records.
        </p>
      {:else}
        <p class="label">What I would build</p>
        <ul class="stack">
          {#each stack as item (item)}
            <li>{item}</li>
          {/each}
        </ul>

        {#if match}
          <p class="label second">Closest thing I have shipped</p>
          <p class="match">{match.name}</p>
          <p class="match-org">{match.org}</p>
          <p class="match-line">{match.line}</p>
        {/if}

        {#if count === 3}
          <a class="btn solid go" href="#contact">
            Talk through it<span class="arrow"></span>
          </a>
        {/if}
      {/if}
    </aside>
  </div>
  </div>
</section>

<style>
  .pipe {
    padding-block: var(--sec-y);
  }

  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    gap: 14px;
    align-items: start;
  }

  .steps {
    display: grid;
    gap: 2px;
  }

  .step {
    background: var(--panel);
    border: 1px solid var(--line-soft);
    border-radius: var(--r-sm);
    padding: clamp(18px, 2vw, 26px);
  }

  .step-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    font-size: var(--fs-base);
    font-weight: 500;
  }

  .n {
    color: var(--orange);
    font-size: var(--fs-sm);
    letter-spacing: 0.06em;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 16px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    min-height: var(--control);
    background: transparent;
    color: var(--text-1);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    padding: 0 18px;
    font-size: var(--fs-sm);
    cursor: pointer;
    transition:
      border-color var(--t-fast) var(--e-out),
      background var(--t-fast) var(--e-out),
      color var(--t-fast) var(--e-out);
  }

  .chip:hover {
    border-color: var(--text-1);
  }

  .chip.on {
    background: var(--accent-500);
    border-color: var(--accent-500);
    color: var(--on-accent);
  }

  /* Sticks to the top of its track rather than stretching the full height
     of the steps column, which left a tall empty panel. */
  .out {
    position: sticky;
    top: var(--s-6);
    align-self: start;
    background-color: var(--panel);
    border: 1px solid var(--line-soft);
    border-radius: var(--r-sm);
    padding: clamp(18px, 2vw, 24px);
  }

  .count {
    font-size: var(--fs-lg);
    font-weight: 500;
    letter-spacing: -0.015em;
    font-variant-numeric: tabular-nums;
  }

  .count span {
    font-size: 0.36em;
    color: var(--muted);
    margin-left: 4px;
  }

  .empty {
    color: var(--muted);
    font-size: var(--fs-base);
    margin-top: 14px;
  }

  .label {
    font-size: var(--fs-sm);
    letter-spacing: 0.05em;
    color: var(--muted);
    margin-top: 22px;
  }

  .label.second {
    margin-top: 26px;
    padding-top: 20px;
    border-top: 1px solid var(--line-soft);
  }

  .stack {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 12px 0 0;
    padding: 0;
  }

  .stack li {
    font-size: var(--fs-sm);
    border: 1px solid var(--line-soft);
    border-radius: var(--r-pill);
    padding: 5px 12px;
    color: var(--text);
  }

  .match {
    font-size: clamp(16px, 1.5vw, 20px);
    font-weight: 500;
    letter-spacing: -0.02em;
    margin-top: 10px;
  }

  .match-org {
    font-size: var(--fs-sm);
    color: var(--orange);
  }

  .match-line {
    font-size: var(--fs-base);
    color: var(--muted);
    margin-top: 8px;
  }

  .go {
    margin-top: 24px;
  }

  @media (max-width: 980px) {
    .grid {
      grid-template-columns: 1fr;
    }
  }
</style>
