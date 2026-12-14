'use client';

import { useEffect, useRef, useState } from 'react';

// Fallback for a scroll that never starts (already at the target)
const SCROLL_SETTLE_FALLBACK_MS = 800;
// A smooth scroll emits a scroll event per frame; this long without one means it
// has landed. Generous on purpose: a busy main thread can space events 200ms
// apart, and a late release is invisible because the target is already shown.
const SCROLL_IDLE_MS = 300;

export interface ScrollTargetLock {
  /** The section the user asked for; wins over the scroll spy while set */
  lockedId: string | null;
  /** True while the programmatic scroll is still travelling */
  isSettling: boolean;
  lockTo: (id: string) => void;
}

// Nested scrollers (the tab bar scrolls sideways) are not the page moving
function isPageScroll(event: Event): boolean {
  return event.target === document || event.target === document.body;
}

/**
 * Remembers the section a nav click scrolled to. The scroll spy cannot be
 * trusted for that: mid-flight it names the sections passing by, and on a short
 * page the target never reaches the spy line, so the spy names a later section.
 * The target is held until the user scrolls the page themselves.
 */
export function useScrollTargetLock(): ScrollTargetLock {
  const [lockedId, setLockedId] = useState<string | null>(null);
  const [isSettling, setIsSettling] = useState(false);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lockTo = (id: string): void => {
    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    fallbackTimerRef.current = setTimeout(() => {
      fallbackTimerRef.current = null;
      setIsSettling(false);
    }, SCROLL_SETTLE_FALLBACK_MS);

    setLockedId(id);
    setIsSettling(true);
  };

  // A fixed timeout ended the settle mid-flight on long smooth scrolls. Wait
  // until the scroll goes idle, or the user takes over.
  useEffect(() => {
    if (!isSettling) return;

    let idleTimer: ReturnType<typeof setTimeout> | null = null;

    const settle = () => {
      setIsSettling(false);
    };
    const handleScroll = (event: Event) => {
      if (!isPageScroll(event)) return;
      // Scrolling has started, so the idle timer takes over from the fallback
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(settle, SCROLL_IDLE_MS);
    };

    // Capture so a body-level scroll container is heard too (its scroll does not bubble)
    window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    // The user taking over the scroll ends the programmatic one
    window.addEventListener('wheel', settle, { passive: true });
    window.addEventListener('touchstart', settle, { passive: true });
    window.addEventListener('keydown', settle);

    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
      window.removeEventListener('wheel', settle);
      window.removeEventListener('touchstart', settle);
      window.removeEventListener('keydown', settle);
      // Settling is over either way; pending timers have nothing left to do
      if (idleTimer) clearTimeout(idleTimer);
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    };
  }, [isSettling]);

  // Once settled, the next page scroll is the user's: hand back to the spy
  const isHolding = lockedId !== null && !isSettling;
  useEffect(() => {
    if (!isHolding) return;

    const handleScroll = (event: Event) => {
      if (isPageScroll(event)) setLockedId(null);
    };

    window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, [isHolding]);

  useEffect(
    () => () => {
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    },
    [],
  );

  return { lockedId, isSettling, lockTo };
}
