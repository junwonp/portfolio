import { describe, expect, it } from 'vitest';

import { getProjectMetadata } from '@/lib/portfolio/catalog';
import { createHomePageData } from '@/lib/portfolio/homePage';

describe('createHomePageData', () => {
  it('shows the same fixed featured projects in every locale', () => {
    for (const locale of ['ko', 'en'] as const) {
      const data = createHomePageData({ locale });

      expect(data.featuredWebProjects.map((experience) => experience.project[0].id)).toEqual([
        'aira',
        'hanyang_chatbot',
        'camerafi_studio',
        'nextjs_portfolio',
      ]);
      expect(data.navSections).toContainEqual({
        id: 'section-featured',
        label: data.labels.sectionSelectedProjects,
      });
    }
  });

  it('returns only the public page data contract', () => {
    const data = createHomePageData({ locale: 'en' });

    expect(Object.keys(data).sort()).toEqual([
      'featuredWebProjects',
      'heroProof',
      'labels',
      'locale',
      'navSections',
      'resumeData',
      'summaryIntroduction',
    ]);
  });

  it('projects the hero proof line from the aira frontmatter in each locale', () => {
    for (const [locale, href] of [
      ['ko', '/projects/aira'],
      ['en', '/en/projects/aira'],
    ] as const) {
      const aira = getProjectMetadata('aira', locale);
      const { heroProof } = createHomePageData({ locale });

      expect(heroProof).toEqual({
        href,
        label: `${aira?.title} · ${aira?.role}`,
        metrics: aira?.metrics,
      });
      expect(heroProof?.metrics.length).toBeGreaterThan(0);
    }
  });
});
