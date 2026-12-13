import Link from 'next/link';

import { getLabels } from '@/lib/portfolio/labels';
import { getLocalizedPathname, type Language } from '@/lib/utils/language';

import * as styles from './not-found.css';

interface NotFoundViewProps {
  locale: Language;
}

// Hook-free and request-free so both the global 404 (server) and the locale
// tree's boundary (client, inside LocaleProvider) can render it.
export function NotFoundView({ locale }: NotFoundViewProps) {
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
