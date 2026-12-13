import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

import { LocaleProvider } from '@/lib/contexts/LocaleContext';
import { labelsMap } from '@/lib/portfolio/labels';
import type { Language } from '@/lib/utils/language';

import { LocaleNotFound } from './LocaleNotFound';

const renderInLocale = (locale: Language) =>
  renderToStaticMarkup(
    <LocaleProvider initialLocale={locale}>
      <LocaleNotFound />
    </LocaleProvider>,
  );

describe('LocaleNotFound', () => {
  it('renders the Korean 404 view and home link inside a Korean shell', () => {
    const markup = renderInLocale('ko');

    expect(markup).toContain(labelsMap.ko.pageNotFound);
    expect(markup).toContain('href="/"');
  });

  it('renders the English 404 view and home link inside an English shell', () => {
    const markup = renderInLocale('en');

    expect(markup).toContain(labelsMap.en.pageNotFound);
    expect(markup).toContain('href="/en"');
  });
});
