import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { LocaleProvider } from '@/lib/contexts/LocaleContext';
import type { Language } from '@/lib/utils/language';

import ProjectDetail from './page';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn() }),
}));

// The locale layout supplies LocaleProvider in the app; rendering a page alone must add it.
const renderInLocale = (locale: Language, node: ReactNode): string =>
  renderToStaticMarkup(<LocaleProvider initialLocale={locale}>{node}</LocaleProvider>);

describe('project detail route', () => {
  it('renders the catalog-selected MDX component inside the detail route', async () => {
    const page = await ProjectDetail({
      params: Promise.resolve({ locale: 'ko', slug: 'aira' }),
    });
    const html = renderInLocale('ko', page);

    expect(html).toContain('2.3만 명이 사용한 AI 캐릭터 채팅 서비스');
    expect(html).toMatch(/<h2 id="[^"]+">프로젝트 소개<\/h2>/);
  });

  it.each(['ko', 'en'] as const)('shows only the Whochu contract period in %s', async (locale) => {
    const page = await ProjectDetail({ params: Promise.resolve({ locale, slug: 'whochu' }) });
    const html = renderInLocale(locale, page);

    expect(html).toContain('2026-08-26 ~ 2026-10-23');
    expect(html).not.toContain('2026-11-04');
  });

  it.each(['ko', 'en'] as const)(
    'renders the Whochu gallery as screenshots without caption text in %s',
    async (locale) => {
      const page = await ProjectDetail({ params: Promise.resolve({ locale, slug: 'whochu' }) });
      const html = renderInLocale(locale, page);

      expect(html).toMatch(
        new RegExp(`<h2 id="[^"]+">${locale === 'ko' ? '스크린샷' : 'Screenshots'}</h2>`),
      );
      expect(html).not.toContain('합성 QA');
      expect(html).not.toContain('character carousel');
      expect(html).not.toContain('캐릭터 캐러셀');
    },
  );
});
