import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { LocaleProvider } from '@/lib/contexts/LocaleContext';

import ProjectLightbox from './ProjectLightbox';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn() }),
}));

describe('ProjectLightbox previews', () => {
  it('provides responsive previews before hydration', () => {
    const html = renderToStaticMarkup(
      <LocaleProvider initialLocale="ko">
        <ProjectLightbox
          images={[{ src: '/desktop.webp', mobileSrc: '/mobile.webp', alt: 'Project screenshot' }]}
        />
      </LocaleProvider>,
    );
    expect(html).toContain('<picture>');
    expect(html).toContain('media="(max-width: 640px)"');
    expect(html).toContain('/mobile.webp');
  });

  it('renders safely with no images', () => {
    const html = renderToStaticMarkup(
      <LocaleProvider initialLocale="ko">
        <ProjectLightbox images={[]} />
      </LocaleProvider>,
    );
    expect(html).not.toContain('<button');
  });
});
