interface ScrollBox {
  clientWidth: number;
  scrollLeft: number;
  scrollWidth: number;
}

interface TabBox {
  offsetLeft: number;
  offsetWidth: number;
}

// Keeps a sliver of the neighbouring tab visible so the bar still reads as scrollable.
const EDGE_PADDING = 8;

/** The scrollLeft that brings the tab fully into view, or null when no scroll is needed. */
export const getTabScrollOffset = (bar: ScrollBox, tab: TabBox): number | null => {
  const maxScroll = bar.scrollWidth - bar.clientWidth;
  if (maxScroll <= 0) return null;

  const tabRight = tab.offsetLeft + tab.offsetWidth;
  const viewLeft = bar.scrollLeft + EDGE_PADDING;
  const viewRight = bar.scrollLeft + bar.clientWidth - EDGE_PADDING;

  let target: number;
  if (tab.offsetLeft < viewLeft) target = tab.offsetLeft - EDGE_PADDING;
  else if (tabRight > viewRight) target = tabRight - bar.clientWidth + EDGE_PADDING;
  else return null;

  return Math.min(Math.max(target, 0), maxScroll);
};
