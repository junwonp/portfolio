import { describe, test } from 'vitest';

import { buildPortfolioDocument } from '@/lib/portfolio/documentProjection';

// The A4 /portfolio route projects resume data plus the MDX catalog on every uncached render, the document's real per-request hot path.
describe('buildPortfolioDocument', () => {
  test('ko', async ({ bench }) => {
    await bench('ko', () => {
      buildPortfolioDocument('ko');
    }).run();
  });

  test('en', async ({ bench }) => {
    await bench('en', () => {
      buildPortfolioDocument('en');
    }).run();
  });
});
