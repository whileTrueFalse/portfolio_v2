<script lang="ts">
  import { onMount } from 'svelte';
  import gsap from 'gsap';
  import ScrollTrigger from 'gsap/ScrollTrigger';
  import Lenis from 'lenis';
  import Hero from './lib/Hero.svelte';
  import Work from './lib/Work.svelte';
  import Showcase from './lib/Showcase.svelte';
  import Ask from './lib/Ask.svelte';
  import Build from './lib/Build.svelte';
  import Pipeline from './lib/Pipeline.svelte';
  import Faq from './lib/Faq.svelte';
  import Contact from './lib/Contact.svelte';
  import Palette from './lib/Palette.svelte';
  import Rail from './lib/Rail.svelte';
  import { setLenis } from './lib/scroll';

  /* The compute illustration shows real figures once the retrieval section
     has actually run on this machine, and dashes until then. */
  let askBackend = '';
  let askEmbedMs = 0;
  let askQueryMs = 0;
  let askPassages = 0;

  onMount(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.registerPlugin(ScrollTrigger);

    let lenis: Lenis | null = null;
    let tickerFn: ((time: number) => void) | null = null;

    if (!reduce) {
      // 0.1 trails the wheel enough to read as lag; 0.16 still smooths but tracks
      lenis = new Lenis({ lerp: 0.16, wheelMultiplier: 1 });
      setLenis(lenis);
      lenis.on('scroll', ScrollTrigger.update);
      tickerFn = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    }

    // Lenis only emits for wheel and touch. Keyboard paging, anchor jumps and
    // restored scroll positions are native, and without this the pinned
    // sections freeze for anyone using them.
    const onNativeScroll = () => ScrollTrigger.update();
    window.addEventListener('scroll', onNativeScroll, { passive: true });

    // Every reveal, hero included. The hero used to be excluded here and
    // animated by a GSAP timeline instead, which meant any throw anywhere
    // earlier in this function left the first screen permanently blank.
    const scrollReveals = gsap.utils.toArray<HTMLElement>('[data-reveal]');
    const splits = gsap.utils.toArray<HTMLElement>('[data-split]');
    const triggers: ScrollTrigger[] = [];
    const tweens: gsap.core.Tween[] = [];

    // Section reveals: plain IntersectionObserver plus a CSS class. GSAP's
    // scroll-driven version silently left sections blank whenever the page
    // was jumped rather than scrolled.
    let revealIO: IntersectionObserver | null = null;
    if (!reduce) {
      revealIO = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('in');
            revealIO?.unobserve(entry.target);
          }
        },
        { threshold: 0.05, rootMargin: '0px 0px -6% 0px' },
      );
      for (const el of scrollReveals) revealIO.observe(el);
    }

    if (!reduce) {

      // Chrome only. The hero's own copy is revealed by the observer above,
      // so nothing here can hide content if it fails.
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro
        .fromTo('.hero .bar', { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.5 }, 0)
        .fromTo('.railnav', { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.6 }, 0.5)
        .fromTo('.launcher', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.65);
      tweens.push(...(intro.getChildren() as gsap.core.Tween[]));

      // headings roll in word by word
      for (const el of splits) {
        const words = el.querySelectorAll('.split-inner');
        if (!words.length) continue;
        gsap.set(words, { yPercent: 115 });
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: 'top 88%',
            once: true,
            onEnter: () =>
              gsap.to(words, {
                yPercent: 0,
                duration: 0.55,
                stagger: 0.035,
                ease: 'power3.out',
              }),
          }),
        );
      }

    }

    const counters = gsap.utils.toArray<HTMLElement>('[data-count]').map((el) => {
      const target = Number(el.dataset.count ?? '0');
      if (reduce) {
        el.textContent = String(target);
        return null;
      }
      const value = { n: 0 };
      return gsap.to(value, {
        n: target,
        duration: 1.6,
        delay: 0.3,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = String(Math.round(value.n));
        },
      });
    });

    ScrollTrigger.refresh();

    return () => {
      triggers.forEach((t) => t.kill());
      tweens.forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
      counters.forEach((t) => t?.kill());
      revealIO?.disconnect();
      window.removeEventListener('scroll', onNativeScroll);
      if (tickerFn) gsap.ticker.remove(tickerFn);
      lenis?.destroy();
      setLenis(null);
    };
  });
</script>

<a class="skip" href="#work">Skip to content</a>

<main>
  <Hero />
  <Work />
  <Showcase
    backend={askBackend}
    embedMs={askEmbedMs}
    queryMs={askQueryMs}
    passages={askPassages}
  />
  <Ask
    on:telemetry={(e) => {
      askBackend = e.detail.backend;
      askEmbedMs = e.detail.embedMs;
      askQueryMs = e.detail.queryMs;
      askPassages = e.detail.passages;
    }}
  />
  <Build />
  <Pipeline />
  <Faq />
  <Contact />
</main>

<Rail />
<Palette />

<style>
  .skip {
    position: fixed;
    top: -100px;
    left: var(--s-4);
    z-index: 80;
    background: var(--accent-500);
    color: var(--on-accent);
    border-radius: var(--r-pill);
    padding: 12px 22px;
    font-size: var(--fs-sm);
    font-weight: 500;
    text-decoration: none;
    transition: top var(--t-fast) var(--e-out);
  }

  .skip:focus {
    top: var(--s-4);
  }
</style>
