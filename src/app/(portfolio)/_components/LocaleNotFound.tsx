'use client';

import { NotFoundView } from '@/app/_components/NotFoundView';
import { useLocale } from '@/lib/contexts/LocaleContext';

// A segment's not-found UI ships with every page under it, so reading the
// request here would make each locale page dynamic. The locale already sits
// in the shell's LocaleProvider, taken from the route params.
export function LocaleNotFound() {
  const { locale } = useLocale();

  return <NotFoundView locale={locale} />;
}
