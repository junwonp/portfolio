import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import HomePage from '@/components/portfolio/home/HomePage';
import { createHomePageData } from '@/lib/portfolio/homePage';
import { getHomeMetadata } from '@/lib/portfolio/metadata';
import { isValidLanguage } from '@/lib/utils/language';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isValidLanguage(locale)) {
    notFound();
  }

  return getHomeMetadata(locale);
}

export default async function Home({ params }: HomePageProps) {
  const { locale } = await params;

  if (!isValidLanguage(locale)) {
    notFound();
  }

  const data = createHomePageData({ locale });

  return <HomePage data={data} />;
}
