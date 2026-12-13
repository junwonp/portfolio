import type { ReactNode } from 'react';
import { isValidElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
  clientShell: vi.fn(() => null),
}));
vi.mock('next/navigation', () => ({ notFound: mocks.notFound }));
vi.mock('@/app/(portfolio)/_components/PortfolioClientShell', () => ({
  PortfolioClientShell: mocks.clientShell,
}));

import { readFileSync } from 'node:fs';

import { RootDocument } from '@/app/_components/RootDocument';
import { PORTFOLIO_URL } from '@/config/site';
import { metadataMap } from '@/lib/utils/metadata';

import PortfolioLayout, { generateMetadata, generateStaticParams } from './layout';

const params = (locale: string) => ({ params: Promise.resolve({ locale }) });

beforeEach(() => {
  vi.clearAllMocks();
});

describe('portfolio locale layout static params', () => {
  it('prerenders exactly the supported locales', () => {
    expect(generateStaticParams()).toEqual([{ locale: 'ko' }, { locale: 'en' }]);
  });
});

describe('portfolio locale layout metadata', () => {
  it('anchors metadataBase and the Korean author on the portfolio URL', async () => {
    const metadata = await generateMetadata(params('ko'));

    expect(String(metadata.metadataBase)).toBe(new URL(PORTFOLIO_URL).href);
    expect(metadata.authors).toEqual([{ name: metadataMap.ko.authorName }]);
  });

  it.each(['ko', 'en'])(
    'keeps the %s locale tree out of search indexes as a root layout',
    async (locale) => {
      const metadata = await generateMetadata(params(locale));

      expect(metadata.robots).toEqual({ index: false, follow: false });
    },
  );

  it('uses the English author name for the English locale', async () => {
    const metadata = await generateMetadata(params('en'));

    expect(metadata.authors).toEqual([{ name: metadataMap.en.authorName }]);
    expect(metadataMap.en.authorName).toBe('Junwon Park');
  });

  it('returns only the site-wide root metadata for an unsupported locale instead of throwing', async () => {
    const metadata = await generateMetadata(params('fr'));

    expect(String(metadata.metadataBase)).toBe(new URL(PORTFOLIO_URL).href);
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.authors).toBeUndefined();
    expect(mocks.notFound).not.toHaveBeenCalled();
  });
});

describe('PortfolioLayout', () => {
  const child = 'page content';

  const renderLayout = async (locale: string) => {
    const document = await PortfolioLayout({
      children: child,
      params: Promise.resolve({ locale }),
    });

    if (!isValidElement<{ children?: ReactNode; lang?: string }>(document)) {
      throw new Error('expected the locale layout to render the root document');
    }

    const shell = document.props.children;

    if (!isValidElement<{ children?: ReactNode; locale?: string }>(shell)) {
      throw new Error('expected the root document to wrap the client shell');
    }

    return { document, shell };
  };

  it.each(['ko', 'en'])(
    'renders the root document with lang %s from the route params',
    async (locale) => {
      const { document } = await renderLayout(locale);

      expect(document.type).toBe(RootDocument);
      expect(document.props.lang).toBe(locale);
    },
  );

  it('wraps the page children in the client shell with the resolved locale', async () => {
    const { shell } = await renderLayout('ko');

    expect(shell.type).toBe(mocks.clientShell);
    expect(shell.props.locale).toBe('ko');
    expect(shell.props.children).toBe(child);
    expect(mocks.notFound).not.toHaveBeenCalled();
  });

  it('forwards the English locale to the client shell', async () => {
    const { shell } = await renderLayout('en');

    expect(shell.props.locale).toBe('en');
  });

  it('does not read the request, so locale pages can render statically', () => {
    const source = readFileSync(new URL('./layout.tsx', import.meta.url), 'utf8');

    expect(source).not.toMatch(/['"]next\/headers['"]/);
  });

  it('returns not found without rendering the shell when the locale is unsupported', async () => {
    await expect(
      PortfolioLayout({ children: child, params: Promise.resolve({ locale: 'fr' }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND');

    expect(mocks.notFound).toHaveBeenCalledTimes(1);
    expect(mocks.clientShell).not.toHaveBeenCalled();
  });
});
