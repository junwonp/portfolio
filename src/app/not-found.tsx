import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';

import { getLabels, labelsMap } from '@/lib/portfolio/labels';
import { resolvePortfolioLocale } from '@/lib/server/portfolioLocale';
import { getLocalizedPathname } from '@/lib/utils/language';

import * as styles from './not-found.css';

// not-found.tsx only accepts a static metadata object, so the title carries both languages.
export const metadata: Metadata = {
  title: `404 · ${labelsMap.ko.pageNotFound} / ${labelsMap.en.pageNotFound}`,
  description: '요청한 페이지를 찾을 수 없습니다. The requested page could not be found.',
};

export default async function NotFound() {
  // The proxy forwards the request locale, the same source the root layout uses for <html lang>.
  const locale = resolvePortfolioLocale((await headers()).get('x-locale'));
  const labels = getLabels(locale);

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>404</h1>
      <p className={styles.description}>{labels.pageNotFound}</p>
      <Link href={getLocalizedPathname('/', locale)} className={styles.homeLink}>
        {labels.goHome}
      </Link>
    </main>
  );
}
