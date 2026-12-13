import Link from 'next/link';
import { Children, isValidElement, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { labelsMap } from '@/lib/portfolio/labels';
import type { Language } from '@/lib/utils/language';

import { NotFoundView } from './NotFoundView';
import * as styles from './not-found.css';
import { notFoundMetadata } from './notFoundMetadata';

type Element = { children?: ReactNode; className?: string; href?: string };

const partsOf = (locale: Language) => {
  const element = NotFoundView({ locale });

  if (!isValidElement<Element>(element)) {
    throw new Error('expected the not found view to render a <main> element');
  }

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

describe('not found metadata', () => {
  it('exports a locale-neutral title because layout metadata does not reach the 404 boundary', () => {
    expect(notFoundMetadata.title).toContain('404');
    expect(notFoundMetadata.title).toContain(labelsMap.ko.pageNotFound);
    expect(notFoundMetadata.title).toContain(labelsMap.en.pageNotFound);
  });
});

describe('NotFoundView', () => {
  it('renders the 404 heading and the Korean message', () => {
    const { element, heading, description } = partsOf('ko');

    expect(element.type).toBe('main');
    expect(element.props.className).toBe(styles.container);
    expect(heading.type).toBe('h1');
    expect(heading.props.children).toBe('404');
    expect(heading.props.className).toBe(styles.title);
    expect(description.type).toBe('p');
    expect(description.props.children).toBe(labelsMap.ko.pageNotFound);
    expect(description.props.className).toBe(styles.description);
  });

  it('links back to the Korean home page', () => {
    const { homeLink } = partsOf('ko');

    expect(homeLink.type).toBe(Link);
    expect(homeLink.props.href).toBe('/');
    expect(homeLink.props.children).toBe(labelsMap.ko.goHome);
  });

  it('renders the English message and home link for the English locale', () => {
    const { description, homeLink } = partsOf('en');

    expect(description.props.children).toBe(labelsMap.en.pageNotFound);
    expect(homeLink.props.href).toBe('/en');
    expect(homeLink.props.children).toBe(labelsMap.en.goHome);
  });
});
