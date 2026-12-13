import { existsSync, readFileSync } from 'node:fs';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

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
});
