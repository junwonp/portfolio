// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { holdScrollPosition } from '@/lib/utils/holdScrollPosition';

const frames: FrameRequestCallback[] = [];
let now = 0;

const runFrame = (advanceMs: number) => {
  now += advanceMs;
  const callbacks = frames.splice(0);
  for (const callback of callbacks) callback(now);
};

const elementAt = (getTop: () => number) =>
  ({ getBoundingClientRect: () => ({ top: getTop() }) }) as unknown as Element;

beforeEach(() => {
  frames.length = 0;
  now = 0;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.push(callback);
    return frames.length;
  });
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.stubGlobal('performance', { now: () => now });
  vi.stubGlobal('scrollBy', vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('holdScrollPosition', () => {
  it('scrolls by however far the element drifted from where it started', () => {
    let top = 400;
    holdScrollPosition(
      elementAt(() => top),
      300,
    );

    top = 150; // content above collapsed and pulled the element up
    runFrame(16);

    expect(window.scrollBy).toHaveBeenCalledWith(0, -250);
  });

  it('does not scroll while the element stays put', () => {
    holdScrollPosition(
      elementAt(() => 400),
      300,
    );
    runFrame(16);

    expect(window.scrollBy).not.toHaveBeenCalled();
  });

  it('stops correcting once the duration has passed', () => {
    let top = 400;
    holdScrollPosition(
      elementAt(() => top),
      100,
    );

    runFrame(150);
    top = 0;
    runFrame(16);

    expect(window.scrollBy).not.toHaveBeenCalled();
    expect(frames).toHaveLength(0);
  });

  it('can be cancelled before it finishes', () => {
    let top = 400;
    const cancel = holdScrollPosition(
      elementAt(() => top),
      300,
    );

    cancel();
    top = 0;
    runFrame(16);

    expect(window.cancelAnimationFrame).toHaveBeenCalled();
  });
});
