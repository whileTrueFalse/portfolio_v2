<script lang="ts">
  import { closing, meta } from './content';
  import Cmd from './Cmd.svelte';
</script>

<section class="contact shell" id="contact">
  <div class="lane">
    <div class="lane-side" data-reveal>
      <h2 class="lane-title">Contact</h2>
      <p class="lane-claim">{closing.note}</p>
    </div>

    <div class="main">
      <p class="line" data-reveal>{closing.line}</p>

      <div class="cmds" data-reveal>
        <Cmd value={meta.email} sigil="@" />
        <Cmd value="git clone https://github.com/whileTrueFalse/FORGE.git" />
      </div>

      <dl class="facts" data-reveal>
        <div>
          <dt>name</dt>
          <dd>{meta.name}</dd>
        </div>
        <div>
          <dt>based</dt>
          <dd>{meta.location}</dd>
        </div>
        <div>
          <dt>email</dt>
          <dd><a href={`mailto:${meta.email}`}>{meta.email}</a></dd>
        </div>
      </dl>
    </div>
  </div>
</section>

<style>
  /* The page ends on the same flat ground it started on — no panel, no
     gradient, no divider. Only the lane marks that a section began. */
  .contact {
    padding-block: var(--sec-y) clamp(60px, 9vw, 110px);
  }

  .main {
    min-width: 0;
  }

  .line {
    margin: 0 0 var(--s-5);
    max-width: 44ch;
    font-size: var(--fs-lg);
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.015em;
  }

  .cmds {
    display: grid;
    gap: 8px;
  }

  .facts {
    display: grid;
    gap: 10px;
    margin: var(--s-6) 0 0;
    padding-top: var(--s-4);
    border-top: 1px solid var(--line-soft);
    font-size: var(--fs-sm);
  }

  .facts > div {
    display: grid;
    grid-template-columns: 130px minmax(0, 1fr);
    gap: var(--s-3);
  }

  dt {
    color: var(--text-3);
  }

  dd {
    margin: 0;
    color: var(--text-2);
  }

  @media (max-width: 560px) {
    .facts > div {
      grid-template-columns: 1fr;
      gap: 2px;
    }
  }
</style>
