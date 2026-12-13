import type { Metadata } from 'next';

import { NotFoundView } from '@/app/_components/NotFoundView';
import { notFoundMetadata } from '@/app/_components/notFoundMetadata';
import { RootDocument } from '@/app/_components/RootDocument';
import { rootMetadata } from '@/app/_components/rootMetadata';

export const metadata: Metadata = { ...rootMetadata, ...notFoundMetadata };

// Catches the notFound() the [locale] root layout throws for an unsupported
// locale (e.g. /xx/yy). That URL matches a route, so global-not-found does not
// apply, and vinext renders this boundary with no layout above it — hence its
// own document. Only `/en/...` resolves to English, which is always a valid
// locale, so an invalid-locale 404 is always Korean and needs no request read.
export default function PortfolioNotFound() {
  return (
    <RootDocument lang="ko">
      <NotFoundView locale="ko" />
    </RootDocument>
  );
}
