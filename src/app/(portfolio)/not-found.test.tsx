import { isValidElement, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { NotFoundView } from '@/app/_components/NotFoundView';
import { RootDocument } from '@/app/_components/RootDocument';
import { PORTFOLIO_URL } from '@/config/site';
import { labelsMap } from '@/lib/portfolio/labels';

import PortfolioNotFound, { metadata } from './not-found';

describe('invalid locale not found metadata', () => {
  it('keeps the bilingual 404 title', () => {
    expect(metadata.title).toContain('404');
    expect(metadata.title).toContain(labelsMap.ko.pageNotFound);
    expect(metadata.title).toContain(labelsMap.en.pageNotFound);
  });

  it('carries the root metadata because no layout renders above this boundary', () => {
    expect(String(metadata.metadataBase)).toBe(new URL(PORTFOLIO_URL).href);
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});

describe('PortfolioNotFound', () => {
  it('renders its own Korean document around the not found view', () => {
    const element = PortfolioNotFound();

    if (!isValidElement<{ children?: ReactNode; lang?: string }>(element)) {
      throw new Error('expected the boundary to render the root document');
    }

    const view = element.props.children;

    if (!isValidElement<{ locale?: string }>(view)) {
      throw new Error('expected the root document to wrap the not found view');
    }

    expect(element.type).toBe(RootDocument);
    expect(element.props.lang).toBe('ko');
    expect(view.type).toBe(NotFoundView);
    expect(view.props.locale).toBe('ko');
  });
});
