import { isValidElement, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { RootDocument } from '@/app/_components/RootDocument';
import { PORTFOLIO_URL } from '@/config/site';

import SiteLayout, { metadata } from './layout';

describe('site root layout metadata', () => {
  it('anchors metadataBase at the configured portfolio URL', () => {
    expect(String(metadata.metadataBase)).toBe(new URL(PORTFOLIO_URL).href);
  });

  it('keeps the non-locale routes out of search indexes', () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});

describe('SiteLayout', () => {
  it('renders a Korean root document around the page', () => {
    const element = SiteLayout({ children: 'page content' });

    if (!isValidElement<{ children?: ReactNode; lang?: string }>(element)) {
      throw new Error('expected the site layout to render the root document');
    }

    expect(element.type).toBe(RootDocument);
    expect(element.props.lang).toBe('ko');
    expect(element.props.children).toBe('page content');
  });
});
