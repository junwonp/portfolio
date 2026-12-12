import Link from 'next/link';
import { Children, isValidElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const requestHeaders = vi.hoisted(() => ({ locale: null as string | null }));
vi.mock('next/headers', () => ({
  headers: async () =>
    new Headers(requestHeaders.locale ? { 'x-locale': requestHeaders.locale } : {}),
}));

import { labelsMap } from '@/lib/portfolio/labels';

import NotFound, { metadata } from './not-found';
import * as styles from './not-found.css';

type Element = { children?: ReactNode; className?: string; href?: string };

const renderNotFound = async () => {
  const element = await NotFound();

  if (!isValidElement<Element>(element)) {
    throw new Error('expected the not found page to render a <main> element');
  }

  return element;
};

const partsOf = async () => {
  const element = await renderNotFound();
  const [heading, description, homeLink] = Children.toArray(element.props.children);

  if (
    !isValidElement<Element>(heading) ||
    !isValidElement<Element>(description) ||
    !isValidElement<Element>(homeLink)
  ) {
    throw new Error('expected a heading, a description and a home link');
  }

  return { element, heading, description, homeLink };
};

beforeEach(() => {
  requestHeaders.locale = null;
});

describe('not found metadata', () => {
  it('exports a locale-neutral title because layout metadata does not reach the 404 boundary', () => {
    expect(metadata.title).toContain('404');
    expect(metadata.title).toContain(labelsMap.ko.pageNotFound);
    expect(metadata.title).toContain(labelsMap.en.pageNotFound);
  });
});

describe('NotFound', () => {
  it('renders the 404 heading and the Korean message by default', async () => {
    const { element, heading, description } = await partsOf();

    expect(element.type).toBe('main');
    expect(element.props.className).toBe(styles.container);
    expect(heading.type).toBe('h1');
    expect(heading.props.children).toBe('404');
    expect(heading.props.className).toBe(styles.title);
    expect(description.type).toBe('p');
    expect(description.props.children).toBe(labelsMap.ko.pageNotFound);
    expect(description.props.className).toBe(styles.description);
  });

  it('links back to the Korean home page by default', async () => {
    const { homeLink } = await partsOf();

    expect(homeLink.type).toBe(Link);
    expect(homeLink.props.href).toBe('/');
    expect(homeLink.props.children).toBe(labelsMap.ko.goHome);
  });

  it('renders the English message and home link for an English request', async () => {
    requestHeaders.locale = 'en';
    const { description, homeLink } = await partsOf();

    expect(description.props.children).toBe(labelsMap.en.pageNotFound);
    expect(homeLink.props.href).toBe('/en');
    expect(homeLink.props.children).toBe(labelsMap.en.goHome);
  });
});
