import { Children, isValidElement, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { PORTFOLIO_URL } from '@/config/site';
import type { Language } from '@/lib/utils/language';

import { RootDocument } from './RootDocument';
import { rootMetadata } from './rootMetadata';

const renderDocument = (lang: Language = 'ko') => {
  const element = RootDocument({ children: 'page content', lang });

  if (
    !isValidElement<{ children?: ReactNode; lang?: string; suppressHydrationWarning?: boolean }>(
      element,
    )
  ) {
    throw new Error('expected the root document to render an <html> element');
  }

  return element;
};

describe('root metadata', () => {
  it('anchors metadataBase at the configured portfolio URL', () => {
    expect(String(rootMetadata.metadataBase)).toBe(new URL(PORTFOLIO_URL).href);
  });

  it('keeps the site out of search indexes', () => {
    expect(rootMetadata.robots).toEqual({ index: false, follow: false });
  });
});

describe('RootDocument', () => {
  it.each(['ko', 'en'] as const)('renders an html element whose lang is %s', (lang) => {
    const element = renderDocument(lang);

    expect(element.type).toBe('html');
    expect(element.props.lang).toBe(lang);
    expect(element.props.suppressHydrationWarning).toBe(true);
  });

  it('injects the theme initializer script into the document head', () => {
    const element = renderDocument();
    const [head, body] = Children.toArray(element.props.children);

    expect(head).toHaveProperty('type', 'head');
    expect(body).toHaveProperty('type', 'body');

    if (!isValidElement<{ children?: ReactNode }>(head)) {
      throw new Error('expected the root document to render a <head> element');
    }

    const [script] = Children.toArray(head.props.children);

    if (!isValidElement<{ src?: string }>(script)) {
      throw new Error('expected the document head to contain a script element');
    }

    expect(script.type).toBe('script');
    expect(script.props.src).toBe('/theme-initializer.js');
  });

  it('renders the page children inside the document body', () => {
    const element = renderDocument();
    const [, body] = Children.toArray(element.props.children);

    if (!isValidElement<{ children?: ReactNode }>(body)) {
      throw new Error('expected the root document to render a <body> element');
    }

    expect(body.props.children).toBe('page content');
  });
});
