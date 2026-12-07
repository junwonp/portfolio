import { getProjectMetadata, PROJECT_ID, type ProjectId } from '@/lib/portfolio/catalog';
import type { HeroProof, HomePageData } from '@/lib/portfolio/homeTypes';
import { getLabels } from '@/lib/portfolio/labels';
import {
  getFeaturedWebProjects,
  getResumeData,
  getSummaryIntroduction,
} from '@/lib/portfolio/resume';
import { getLocalizedPathname, type Language } from '@/lib/utils/language';

interface CreateHomePageDataInput {
  locale: Language;
}

// One fixed set for every visitor, ordered by what an interviewer should open first.
export const featuredProjectIds: readonly ProjectId[] = [
  PROJECT_ID.aira,
  PROJECT_ID.hanyangChatbot,
  PROJECT_ID.camerafiStudio,
  PROJECT_ID.nextjsPortfolio,
];

// The hero proof line reads aira's frontmatter so its numbers never drift from the detail page.
const HERO_PROOF_SLUG = 'aira';

const getHeroProof = (locale: Language): HeroProof | null => {
  const metadata = getProjectMetadata(HERO_PROOF_SLUG, locale);

  if (!metadata?.metrics?.length) return null;

  return {
    href: getLocalizedPathname(`/projects/${HERO_PROOF_SLUG}`, locale),
    label: `${metadata.title} · ${metadata.role}`,
    metrics: metadata.metrics,
  };
};

export const createHomePageData = ({ locale }: CreateHomePageDataInput): HomePageData => {
  const labels = getLabels(locale);
  const resumeData = getResumeData(locale);
  const featuredWebProjects = getFeaturedWebProjects(locale, featuredProjectIds);
  const summaryIntroduction = getSummaryIntroduction(locale);
  const navSections = [
    { id: 'section-intro', label: labels.sectionIntro },
    ...(featuredWebProjects.length > 0
      ? [{ id: 'section-featured', label: labels.sectionSelectedProjects }]
      : []),
    { id: 'section-work', label: labels.sectionWork },
    { id: 'section-skills', label: labels.sectionSkills },
    { id: 'section-projects', label: labels.sectionAwards },
    { id: 'section-education', label: labels.sectionEducation },
  ];

  return {
    featuredWebProjects,
    heroProof: getHeroProof(locale),
    labels,
    locale,
    navSections,
    resumeData,
    summaryIntroduction,
  };
};
