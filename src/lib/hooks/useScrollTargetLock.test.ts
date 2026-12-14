// @vitest-environment jsdom
// @module-tag dom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useScrollTargetLock } from './useScrollTargetLock';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.clearAllTimers();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

function scrollPage(): void {
  document.dispatchEvent(new Event('scroll'));
}

describe('useScrollTargetLock', () => {
  it('starts without a target', () => {
    const { result } = renderHook(() => useScrollTargetLock());

    expect(result.current.lockedId).toBeNull();
    expect(result.current.isSettling).toBe(false);
  });

  it('keeps the target after the scroll settles, until the page scrolls again', () => {
    const { result } = renderHook(() => useScrollTargetLock());

    act(() => {
      result.current.lockTo('gamma');
    });
    expect(result.current.lockedId).toBe('gamma');
    expect(result.current.isSettling).toBe(true);

    act(() => {
      scrollPage();
      vi.advanceTimersByTime(300);
    });
    // A short page bottoms out before the section reaches the spy line, so the
    // spy would name a later section here; the clicked one has to stay
    expect(result.current.isSettling).toBe(false);
    expect(result.current.lockedId).toBe('gamma');

    act(() => {
      scrollPage();
    });
    expect(result.current.lockedId).toBeNull();
  });

  it('settles on the fallback timer when the scroll never starts', () => {
    const { result } = renderHook(() => useScrollTargetLock());

    act(() => {
      result.current.lockTo('gamma');
    });
    act(() => {
      vi.advanceTimersByTime(799);
    });
    expect(result.current.isSettling).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.isSettling).toBe(false);
    expect(result.current.lockedId).toBe('gamma');
  });

  it('ignores nested scrollers both while settling and while holding the target', () => {
    const tabBar = document.createElement('nav');
    document.body.appendChild(tabBar);
    const { result } = renderHook(() => useScrollTargetLock());

    act(() => {
      result.current.lockTo('gamma');
    });
    act(() => {
      vi.advanceTimersByTime(700);
      tabBar.dispatchEvent(new Event('scroll'));
    });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    // The nested scroll did not swap the fallback for the idle timer
    expect(result.current.isSettling).toBe(false);

    act(() => {
      tabBar.dispatchEvent(new Event('scroll'));
    });
    expect(result.current.lockedId).toBe('gamma');
  });

  it('stops settling when the user takes over, and drops the target once they scroll', () => {
    const { result } = renderHook(() => useScrollTargetLock());

    act(() => {
      result.current.lockTo('gamma');
    });
    act(() => {
      window.dispatchEvent(new Event('wheel'));
    });
    expect(result.current.isSettling).toBe(false);
    expect(result.current.lockedId).toBe('gamma');
    expect(vi.getTimerCount()).toBe(0);

    act(() => {
      scrollPage();
    });
    expect(result.current.lockedId).toBeNull();
  });

  it('moves the target when another section is requested while holding one', () => {
    const { result } = renderHook(() => useScrollTargetLock());

    act(() => {
      result.current.lockTo('alpha');
    });
    act(() => {
      vi.advanceTimersByTime(800);
    });
    act(() => {
      result.current.lockTo('gamma');
    });

    expect(result.current.lockedId).toBe('gamma');
    expect(result.current.isSettling).toBe(true);
  });

  it('clears its timers on unmount', () => {
    const { result, unmount } = renderHook(() => useScrollTargetLock());
    act(() => {
      result.current.lockTo('gamma');
    });
    expect(vi.getTimerCount()).toBe(1);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
