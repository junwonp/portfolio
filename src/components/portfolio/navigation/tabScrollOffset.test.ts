import { describe, expect, it } from 'vitest';

import { getTabScrollOffset } from './tabScrollOffset';

// Bar 229px wide showing 306px of tabs, matching the English project nav at 375px.
const bar = { scrollLeft: 0, clientWidth: 229, scrollWidth: 306 };

describe('getTabScrollOffset', () => {
  it('returns null when the tab is already fully visible', () => {
    expect(getTabScrollOffset(bar, { offsetLeft: 60, offsetWidth: 40 })).toBeNull();
  });

  it('scrolls right so a tab clipped at the end lines up with the right edge', () => {
    // Tab spans 221–306; padding keeps 8px clear of the edge, clamped to the max scroll (77).
    expect(getTabScrollOffset(bar, { offsetLeft: 221, offsetWidth: 85 })).toBe(77);
  });

  it('scrolls left so a tab clipped at the start lines up with the left edge', () => {
    expect(getTabScrollOffset({ ...bar, scrollLeft: 77 }, { offsetLeft: 4, offsetWidth: 61 })).toBe(
      0,
    );
  });

  it('keeps an edge padding when there is room to scroll', () => {
    const wide = { scrollLeft: 0, clientWidth: 200, scrollWidth: 600 };
    expect(getTabScrollOffset(wide, { offsetLeft: 250, offsetWidth: 50 })).toBe(108);
  });

  it('returns null when the bar does not overflow', () => {
    expect(
      getTabScrollOffset(
        { scrollLeft: 0, clientWidth: 300, scrollWidth: 300 },
        { offsetLeft: 250, offsetWidth: 50 },
      ),
    ).toBeNull();
  });
});
