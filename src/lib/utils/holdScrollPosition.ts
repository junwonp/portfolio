/**
 * Keeps an element at its current viewport position while content above it
 * animates (for example a collapsing accordion panel), by scrolling the page
 * frame by frame for `durationMs`. Returns a function that stops early.
 */
export const holdScrollPosition = (element: Element, durationMs: number): (() => void) => {
  const startTop = element.getBoundingClientRect().top;
  const startedAt = performance.now();
  let frame = 0;

  const correct = (timestamp: number) => {
    if (timestamp - startedAt > durationMs) return;

    const drift = element.getBoundingClientRect().top - startTop;
    if (drift !== 0) window.scrollBy(0, drift);
    frame = requestAnimationFrame(correct);
  };

  frame = requestAnimationFrame(correct);

  return () => cancelAnimationFrame(frame);
};
