/**
 * Svelte actions for the motion details: word-by-word roll-in on headings and
 * magnetic hover on the round buttons.
 */

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Wraps every word in a clipped span so GSAP can roll them up from below.
 * Plain-text elements only — it replaces the node's contents.
 */
export function split(node: HTMLElement) {
  const text = node.textContent ?? '';
  if (!text.trim()) return;

  node.textContent = '';
  node.classList.add('split');

  for (const word of text.trim().split(/\s+/)) {
    const clip = document.createElement('span');
    clip.className = 'split-word';
    const inner = document.createElement('span');
    inner.className = 'split-inner';
    inner.textContent = word;
    clip.appendChild(inner);
    node.appendChild(clip);
    node.appendChild(document.createTextNode(' '));
  }

  return {
    destroy() {
      node.textContent = text;
    },
  };
}

/** Pulls a button gently toward the cursor. */
export function magnetic(node: HTMLElement, strength = 0.32) {
  if (reduced()) return;

  let frame = 0;

  const move = (event: PointerEvent) => {
    const rect = node.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      node.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
    });
  };

  const reset = () => {
    cancelAnimationFrame(frame);
    node.style.transform = '';
  };

  node.addEventListener('pointermove', move);
  node.addEventListener('pointerleave', reset);

  return {
    destroy() {
      cancelAnimationFrame(frame);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', reset);
    },
  };
}
