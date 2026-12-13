import { isValidElement } from 'react';
import { describe, expect, it } from 'vitest';

import { LocaleNotFound } from '@/app/(portfolio)/_components/LocaleNotFound';
import { labelsMap } from '@/lib/portfolio/labels';

import NotFound, { metadata } from './not-found';

describe('locale not found metadata', () => {
  it('exports a locale-neutral title because layout metadata does not reach the 404 boundary', () => {
    expect(metadata.title).toContain('404');
    expect(metadata.title).toContain(labelsMap.ko.pageNotFound);
    expect(metadata.title).toContain(labelsMap.en.pageNotFound);
  });
});

describe('locale NotFound', () => {
  it('delegates to the client view that reads the locale from the shell', () => {
    const element = NotFound();

    expect(isValidElement(element)).toBe(true);
    expect(element.type).toBe(LocaleNotFound);
  });
});
