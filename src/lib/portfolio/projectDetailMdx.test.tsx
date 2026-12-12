import { existsSync, readFileSync } from 'node:fs';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import ProjectDetail from '@/app/(portfolio)/[locale]/projects/[slug]/page';
import AiraKo from '@/content/projects/aira/detail.ko.mdx';
import { LocaleProvider } from '@/lib/contexts/LocaleContext';
import type { Language } from '@/lib/utils/language';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn() }),
}));

// The locale layout supplies LocaleProvider in the app; rendering a page alone must add it.
const renderInLocale = (locale: Language, node: ReactNode): string =>
  renderToStaticMarkup(<LocaleProvider initialLocale={locale}>{node}</LocaleProvider>);

const airaDetailSource = readFileSync(
  new URL('../../content/projects/aira/detail.ko.mdx', import.meta.url),
  'utf8',
);

const whochuScreens = [
  '/images/whochu/01-home.png',
  '/images/whochu/02-explore.png',
  '/images/whochu/03-character-detail.png',
  '/images/whochu/04-world-detail.png',
  '/images/whochu/05-world-friends.png',
  '/images/whochu/06-chat.png',
] as const;

describe('project detail MDX', () => {
  it('keeps prose in the MDX body instead of a serialized blocks export', () => {
    expect(airaDetailSource).not.toContain('export const blocks');
    expect(airaDetailSource).toContain('## 프로젝트 소개');
  });

  it('renders direct MDX prose with a heading id', () => {
    const html = renderInLocale(
      'ko',
      <AiraKo metadata={{ techStack: ['TypeScript'] }} locale="ko" />,
    );

    expect(html).toContain('2.3만 명이 사용한 AI 캐릭터 채팅 서비스');
    expect(html).toMatch(/<h2 id="[^"]+">프로젝트 소개<\/h2>/);
  });

  it('renders the catalog-selected MDX component inside the detail route', async () => {
    const page = await ProjectDetail({
      params: Promise.resolve({ locale: 'ko', slug: 'aira' }),
    });
    const html = renderInLocale('ko', page);

    expect(html).toContain('2.3만 명이 사용한 AI 캐릭터 채팅 서비스');
    expect(html).toMatch(/<h2 id="[^"]+">프로젝트 소개<\/h2>/);
  });

  it('references six Whochu screenshots in the same order in both locales', () => {
    for (const locale of ['ko', 'en'] as const) {
      const source = readFileSync(
        new URL(`../../content/projects/whochu/detail.${locale}.mdx`, import.meta.url),
        'utf8',
      );
      const images = [...source.matchAll(/src: '(\/images\/whochu\/[^']+)'/g)].map(
        (match) => match[1],
      );

      expect(images).toEqual(whochuScreens);
      for (const image of images) {
        expect(existsSync(new URL(`../../../public${image}`, import.meta.url)), image).toBe(true);
      }
    }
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
