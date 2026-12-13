import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { RootDocument } from '@/app/_components/RootDocument';
import { rootMetadata } from '@/app/_components/rootMetadata';
import { PortfolioClientShell } from '@/app/(portfolio)/_components/PortfolioClientShell';
import { isValidLanguage } from '@/lib/utils/language';
import { metadataMap } from '@/lib/utils/metadata';

export function generateStaticParams() {
  return [{ locale: 'ko' }, { locale: 'en' }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!isValidLanguage(locale)) {
    return rootMetadata;
  }

  const content = metadataMap[locale];
  return {
    ...rootMetadata,
    authors: [{ name: content.authorName }],
  };
}

interface PortfolioLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

// This is a root layout: `<html lang>` comes from the validated route param,
// never from the request, so locale pages stay static and edge-cacheable.
export default async function PortfolioLayout({ children, params }: PortfolioLayoutProps) {
  const { locale } = await params;

  if (!isValidLanguage(locale)) {
    notFound();
  }

  return (
    <RootDocument lang={locale}>
      <PortfolioClientShell locale={locale}>{children}</PortfolioClientShell>
    </RootDocument>
  );
}
