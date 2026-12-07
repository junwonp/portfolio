import { getProjectMetadata, PROJECT_ID, type ProjectId } from '@/lib/portfolio/catalog';
import type { HeroProof, HomePageData } from '@/lib/portfolio/homeTypes';
import { getLabels } from '@/lib/portfolio/labels';
import type { SummaryPresetId, TailoredViewOverride } from '@/lib/portfolio/resume';
import {
  getFeaturedWebProjects,
  getResumeData,
  getSummaryIntroduction,
  resolveTailoredView,
} from '@/lib/portfolio/resume';
import { getLocalizedPathname, type Language } from '@/lib/utils/language';

export type PageSearchParamsRecord = Record<string, string | string[] | undefined>;

interface ResolvedHomeTailoredView {
  projectIds: string[];
  summaryPreset: SummaryPresetId;
}

interface CreateHomePageDataInput {
  locale: Language;
  tailoredView: ResolvedHomeTailoredView;
}

export const defaultSelectedProjectIds: readonly ProjectId[] = [
  PROJECT_ID.aira,
  PROJECT_ID.todayWeather,
  PROJECT_ID.nextjsPortfolio,
  PROJECT_ID.kftcPlatform,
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

const getParamValues = (searchParams: PageSearchParamsRecord, key: string): string[] => {
  const value = searchParams[key];

  if (typeof value === 'string') {
    return [value];
  }

  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }

  return [];
};

const appendValues = (params: URLSearchParams, key: string, values: string[]) => {
  for (const value of values) {
    params.append(key, value);
  }
};

const hasAnyParam = (searchParams: PageSearchParamsRecord, keys: string[]): boolean =>
  keys.some((key) => getParamValues(searchParams, key).length > 0);

const toHomeUrlSearchParams = (searchParams: PageSearchParamsRecord): URLSearchParams => {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    if (typeof value === 'string') {
      params.append(key, value);
    } else if (Array.isArray(value)) {
      appendValues(
        params,
        key,
        value.filter((item): item is string => typeof item === 'string'),
      );
    }
  }

  if (!hasAnyParam(searchParams, ['role'])) {
    appendValues(params, 'role', getParamValues(searchParams, 'v'));
  }

  if (!hasAnyParam(searchParams, ['summary'])) {
    appendValues(params, 'summary', getParamValues(searchParams, 'preset'));
  }

  if (!hasAnyParam(searchParams, ['projects', 'projectIds', 'projectId'])) {
    appendValues(params, 'projects', getParamValues(searchParams, 'p'));
  }

  return params;
};

export const resolveHomeTailoredViewFromSearchParams = (
  searchParams: PageSearchParamsRecord,
): ResolvedHomeTailoredView => {
  return resolveTailoredView(toHomeUrlSearchParams(searchParams));
};

export const resolveHomeTailoredViewFromOverride = (
  override: TailoredViewOverride,
): ResolvedHomeTailoredView => {
  return resolveTailoredView(new URLSearchParams(), override);
};

export const createHomePageData = ({
  locale,
  tailoredView,
}: CreateHomePageDataInput): HomePageData => {
  const labels = getLabels(locale);
  const resumeData = getResumeData(locale);
  const featuredProjectsMode = tailoredView.projectIds.length > 0 ? 'role-fit' : 'selected';
  const featuredProjectIds =
    featuredProjectsMode === 'role-fit' ? tailoredView.projectIds : defaultSelectedProjectIds;
  const featuredWebProjects = getFeaturedWebProjects(locale, featuredProjectIds);
  const summaryIntroduction = getSummaryIntroduction(locale);
  const navSections = [
    { id: 'section-intro', label: labels.sectionIntro },
    ...(featuredWebProjects.length > 0
      ? [
          {
            id: 'section-featured',
            label:
              featuredProjectsMode === 'role-fit'
                ? labels.sectionFeaturedProjects
                : labels.sectionSelectedProjects,
          },
        ]
      : []),
    { id: 'section-work', label: labels.sectionWork },
    { id: 'section-skills', label: labels.sectionSkills },
    { id: 'section-projects', label: labels.sectionAwards },
    { id: 'section-education', label: labels.sectionEducation },
  ];

  return {
    featuredProjectsMode,
    featuredWebProjects,
    heroProof: getHeroProof(locale),
    labels,
    locale,
    navSections,
    resumeData,
    summaryIntroduction,
  };
};
