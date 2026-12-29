import type Lenis from 'lenis';

let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}

/** Scrolls to a selector, through Lenis when it is running. */
export function scrollTo(target: string) {
  const el = document.querySelector(target);
  if (!el) return;
  if (instance) instance.scrollTo(el as HTMLElement, { offset: 0 });
  else el.scrollIntoView({ behavior: 'smooth' });
}
