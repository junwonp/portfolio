import type { Metadata } from 'next';
import { headers } from 'next/headers';

import { NotFoundView } from '@/app/_components/NotFoundView';
import { notFoundMetadata } from '@/app/_components/notFoundMetadata';
import { RootDocument } from '@/app/_components/RootDocument';
import { rootMetadata } from '@/app/_components/rootMetadata';
import { resolvePortfolioLocale } from '@/lib/server/portfolioLocale';

export const metadata: Metadata = { ...rootMetadata, ...notFoundMetadata };

// Unmatched URLs bypass every layout, so this renders its own document. A 404
// is never cached, so reading the request here costs no page its static
// render. The proxy forwards the request locale on the `X-Locale` response
// header, which vinext exposes to `headers()`.
export default async function GlobalNotFound() {
  const locale = resolvePortfolioLocale((await headers()).get('x-locale'));

  return (
    <RootDocument lang={locale}>
      <NotFoundView locale={locale} />
    </RootDocument>
  );
}
