import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { prefersReducedMotion } from '@/lib/utils/motion';

export function getPageScrollElement(): HTMLElement {
  if (typeof document === 'undefined') return {} as HTMLElement;
  const body = document.body;
  const doc = document.documentElement;

  if (body.scrollHeight > body.clientHeight && doc.scrollHeight <= doc.clientHeight) {
    return body;
  }

  return (document.scrollingElement as HTMLElement | null) ?? doc;
}

export function getPageScrollHeight(): number {
  if (typeof document === 'undefined') return 0;
  const body = document.body;
  const doc = document.documentElement;

  return Math.max(
    body.offsetHeight,
    body.scrollHeight,
    doc.clientHeight,
    doc.offsetHeight,
    doc.scrollHeight,
  );
}

export function getPageScrollY(): number {
  if (typeof window === 'undefined') return 0;
  const scrollElement = getPageScrollElement();
  return scrollElement === document.body ? document.body.scrollTop : window.scrollY;
}

export function scrollPageTo(top: number, behavior: ScrollBehavior = 'smooth'): void {
  if (typeof window === 'undefined') return;
  // The global CSS kill-switch cannot stop JS-driven scrolling, so gate it here
  const effectiveBehavior = prefersReducedMotion() ? 'auto' : behavior;
  const scrollElement = getPageScrollElement();

  if (scrollElement === document.body) {
    scrollElement.scrollTo({ top, behavior: effectiveBehavior });
    return;
  }

  window.scrollTo({ top, behavior: effectiveBehavior });
}

// Programmatic scrolling can settle a few pixels short of its target (notably
// iOS Safari); the slack keeps the section it was aimed at active
const SECTION_TOP_TOLERANCE = 8;

// The active section is the last one whose top has crossed the activation line,
// so a long section stays active until the next one actually arrives. Comparing
// distances instead hands the highlight over halfway through a section.
function findActiveId(ids: string[], line: number): string | undefined {
  let firstMeasured: string | undefined;
  let lastCrossed: string | undefined;

  for (const id of ids) {
    const el = document.getElementById(id);
    if (!el) continue;
    firstMeasured ??= id;
    if (el.getBoundingClientRect().top <= line + SECTION_TOP_TOLERANCE) lastCrossed = id;
  }

  return lastCrossed ?? firstMeasured ?? ids[0];
}

// Near the end of the page the line slides from the threshold down to the
// viewport bottom. Trailing sections too short to ever reach the threshold
// would otherwise never become active by scrolling.
function getActivationLine(threshold: number, scrollY: number, maxScrollY: number): number {
  const tailLength = Math.min(window.innerHeight - threshold, maxScrollY);
  const remaining = maxScrollY - scrollY;
  if (tailLength <= 0 || remaining >= tailLength) return threshold;

  const tailProgress = 1 - Math.max(0, remaining) / tailLength;
  return threshold + (window.innerHeight - threshold) * tailProgress;
}

interface ScrollSpyOptions {
  threshold?: number | (() => number);
  isDisabled?: () => boolean;
}

export function useScrollSpy(getIds: () => string[], options: ScrollSpyOptions = {}) {
  const [activeId, setActiveId] = useState('');

  // Keep latest getIds and options in refs to prevent triggering useEffect on every render
  const getIdsRef = useRef(getIds);
  const optionsRef = useRef(options);
  const updateActiveIdRef = useRef<(() => void) | null>(null);
  const wasDisabledRef = useRef(false);
  const idsKeyRef = useRef('');

  useLayoutEffect(() => {
    getIdsRef.current = getIds;
    optionsRef.current = options;

    // Scroll events are ignored while disabled, so the id is stale when the
    // lock lifts. Section ids can also arrive a render after mount (they are
    // read from the article), leaving nothing active until the first scroll.
    // Re-measure before paint in both cases so the caller never shows it.
    const isDisabled = options.isDisabled?.() ?? false;
    const idsKey = getIds().join('\n');
    const isReEnabled = wasDisabledRef.current && !isDisabled;
    if (isReEnabled || idsKey !== idsKeyRef.current) updateActiveIdRef.current?.();
    wasDisabledRef.current = isDisabled;
    idsKeyRef.current = idsKey;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let frameId: number | null = null;

    const updateActiveId = () => {
      const currentOptions = optionsRef.current;
      if (currentOptions.isDisabled?.()) return;

      const ids = getIdsRef.current();
      if (ids.length === 0) return;

      const totalHeight = getPageScrollHeight();
      const maxScrollY = Math.max(0, totalHeight - window.innerHeight);
      const scrollY = getPageScrollY();

      if (maxScrollY > 50 && scrollY >= maxScrollY - 50) {
        setActiveId(ids[ids.length - 1]);
        return;
      }

      const threshold =
        typeof currentOptions.threshold === 'function'
          ? currentOptions.threshold()
          : (currentOptions.threshold ?? 120);

      const current = findActiveId(ids, getActivationLine(threshold, scrollY, maxScrollY));
      if (current !== undefined) setActiveId(current);
    };
    updateActiveIdRef.current = updateActiveId;

    const scheduleUpdate = () => {
      if (frameId !== null) return;

      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        updateActiveId();
      });
    };

    const scrollElement = getPageScrollElement();
    scrollElement.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    // Rotation and reflow move sections without a scroll event
    window.addEventListener('resize', scheduleUpdate);

    scheduleUpdate();

    return () => {
      scrollElement.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      updateActiveIdRef.current = null;
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  return activeId;
}
