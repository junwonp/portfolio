import type { Metadata } from 'next';
import { notFoundMetadata } from '@/app/_components/notFoundMetadata';
import { LocaleNotFound } from '@/app/(portfolio)/_components/LocaleNotFound';

export const metadata: Metadata = notFoundMetadata;

// Handles notFound() thrown by pages under the locale layout. An invalid locale
// segment lands on (portfolio)/not-found.tsx and unmatched URLs on
// app/global-not-found.tsx.
export default function NotFound() {
  return <LocaleNotFound />;
}
