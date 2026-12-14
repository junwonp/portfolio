'use client';

import { useEffect, useRef, useState } from 'react';

import { getPageScrollY, scrollPageTo, useScrollSpy } from '@/lib/hooks/useScrollSpy';

import { useBottomNavDrag } from './useBottomNavDrag';

export interface NavTab {
  id: string;
  label: string;
}

// Fallback for a scroll that never starts (already at the target)
const SCROLL_SETTLE_FALLBACK_MS = 800;
// A smooth scroll emits a scroll event per frame; this long without one means it
// has landed. Generous on purpose: a busy main thread can space events 200ms
// apart, and a late release is invisible because the pill already sits on the target.
const SCROLL_IDLE_MS = 300;

interface UseNavPillOptions {
  isProject: boolean;
  tabs: NavTab[];
}

export function useNavPill({ isProject, tabs }: UseNavPillOptions) {
  const [windowWidth, setWindowWidth] = useState(() =>
    typeof window === 'undefined' ? 1024 : window.innerWidth,
  );

  const tabBarRef = useRef<HTMLElement | null>(null);

  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeIdManual, setActiveIdManual] = useState<string | null>(null);

  const scrollToTarget = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;

    let offset = 80;
    if (!isProject) {
      const header = document.querySelector('.sticky-header');
      const headerHeight =
        header instanceof HTMLElement && getComputedStyle(header).display !== 'none'
          ? header.offsetHeight
          : 0;
      offset = headerHeight;
    }

    const top = el.getBoundingClientRect().top + getPageScrollY() - offset;

    setIsScrolling(true);
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      scrollTimeoutRef.current = null;
      setIsScrolling(false);
      setActiveIdManual(null);
    }, SCROLL_SETTLE_FALLBACK_MS);

    scrollPageTo(top);
    setActiveIdManual(id);
  };

  const tabIds = tabs.map((tab) => tab.id);

  const activeIdFromSpy = useScrollSpy(() => tabIds, {
    threshold: () => (isProject ? 120 : 100),
    isDisabled: () => isDragging || isScrolling,
  });

  const activeId = activeIdManual !== null ? activeIdManual : activeIdFromSpy;
  const activeIndex = tabs.findIndex((tab) => tab.id === activeId);

  const {
    pillLeft,
    pillWidth,
    isDragging,
    dragOffset,
    dragHoveredId,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  } = useBottomNavDrag({
    tabBarRef,
    activeIndex,
    activeId,
    tabs,
    windowWidth,
    scrollToTarget,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // A fixed timeout handed the pill back to the spy mid-flight on long smooth
  // scrolls. Hold the lock until the scroll goes idle, or the user takes over.
  useEffect(() => {
    if (!isScrolling) return;

    let idleTimer: ReturnType<typeof setTimeout> | null = null;

    const releaseLock = () => {
      setIsScrolling(false);
      setActiveIdManual(null);
    };
    const handleScroll = (event: Event) => {
      // Nested scrollers (the tab bar scrolls sideways) must not hold the lock
      if (event.target !== document && event.target !== document.body) return;
      // Scrolling has started, so the idle timer takes over from the fallback
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = null;
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(releaseLock, SCROLL_IDLE_MS);
    };

    // Capture so a body-level scroll container is heard too (its scroll does not bubble)
    window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    // The user taking over the scroll ends the programmatic one
    window.addEventListener('wheel', releaseLock, { passive: true });
    window.addEventListener('touchstart', releaseLock, { passive: true });
    window.addEventListener('keydown', releaseLock);

    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
      window.removeEventListener('wheel', releaseLock);
      window.removeEventListener('touchstart', releaseLock);
      window.removeEventListener('keydown', releaseLock);
      // The lock is gone either way; pending settle timers have nothing left to do
      if (idleTimer) clearTimeout(idleTimer);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = null;
    };
  }, [isScrolling]);

  useEffect(
    () => () => {
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    },
    [],
  );

  return {
    tabBarRef,
    activeId,
    scrollToTarget,
    pillLeft,
    pillWidth,
    isDragging,
    dragOffset,
    dragHoveredId,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}
