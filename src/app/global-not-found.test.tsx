import { isValidElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const requestHeaders = vi.hoisted(() => ({ locale: null as string | null }));
vi.mock('next/headers', () => ({
  headers: async () =>
    new Headers(requestHeaders.locale ? { 'x-locale': requestHeaders.locale } : {}),
}));

import { PORTFOLIO_URL } from '@/config/site';
import { labelsMap } from '@/lib/portfolio/labels';

import { NotFoundView } from './_components/NotFoundView';
import { RootDocument } from './_components/RootDocument';
import GlobalNotFound, { metadata } from './global-not-found';

type DocumentProps = { children?: ReactNode; lang?: string };

const renderGlobalNotFound = async () => {
  const element = await GlobalNotFound();

  if (!isValidElement<DocumentProps>(element)) {
    throw new Error('expected the global 404 to render the root document');
  }

  const view = element.props.children;

  if (!isValidElement<{ locale?: string }>(view)) {
    throw new Error('expected the root document to wrap the not found view');
  }

  return { element, view };
};

beforeEach(() => {
  requestHeaders.locale = null;
});

describe('global not found metadata', () => {
  it('keeps the bilingual 404 title', () => {
    expect(metadata.title).toContain('404');
    expect(metadata.title).toContain(labelsMap.ko.pageNotFound);
    expect(metadata.title).toContain(labelsMap.en.pageNotFound);
  });

  it('keeps the site-wide metadata base and noindex directive', () => {
    expect(String(metadata.metadataBase)).toBe(new URL(PORTFOLIO_URL).href);
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});

describe('GlobalNotFound', () => {
  it('renders its own Korean document by default', async () => {
    const { element, view } = await renderGlobalNotFound();

    expect(element.type).toBe(RootDocument);
    expect(element.props.lang).toBe('ko');
    expect(view.type).toBe(NotFoundView);
    expect(view.props.locale).toBe('ko');
  });

  it('follows the forwarded x-locale header for an English request', async () => {
    requestHeaders.locale = 'en';
    const { element, view } = await renderGlobalNotFound();

    expect(element.props.lang).toBe('en');
    expect(view.props.locale).toBe('en');
  });

  it('falls back to Korean when the x-locale header is unsupported', async () => {
    requestHeaders.locale = 'fr';
    const { element } = await renderGlobalNotFound();

    expect(element.props.lang).toBe('ko');
  });
});
