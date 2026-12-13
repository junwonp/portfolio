import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { RootDocument } from '@/app/_components/RootDocument';
import { rootMetadata } from '@/app/_components/rootMetadata';

export const metadata: Metadata = rootMetadata;

// Root layout for the routes outside the locale tree (/a, /portfolio, /print,
// /resume). They are Korean documents, so `lang` is fixed and no request read
// is needed.
export default function SiteLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <RootDocument lang="ko">{children}</RootDocument>;
}
