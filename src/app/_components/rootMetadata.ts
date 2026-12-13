import type { Metadata } from 'next';

import { PORTFOLIO_URL } from '@/config/site';

// Every root layout (and global-not-found) spreads this so no entry point can
// drop the site-wide metadata base or the noindex directive.
export const rootMetadata = {
  metadataBase: new URL(PORTFOLIO_URL),
  // Deliberately excluded from search indexes; see public/robots.txt.
  robots: { index: false, follow: false },
} satisfies Metadata;
