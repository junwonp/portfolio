import { normalizeApplicationProjectIdentifiers } from '@/lib/portfolio/catalog';
import type { RolePresetId, SummaryPresetId } from '@/lib/portfolio/resume';
import { APPLICATION_SLUG_LENGTH } from '@/lib/utils/applicationSlug';

export {
  isReservedApplicationSlug,
  normalizeApplicationSlug,
  RESERVED_APPLICATION_SLUGS,
} from '@/lib/utils/applicationSlug';

export interface ApplicationLink {
  companyName: string;
  createdAt: string;
  expiresAt: string;
  id: number;
  label: string;
  projectIds: string[];
  role: RolePresetId | null;
  slug: string;
  summaryPreset: SummaryPresetId;
}

export interface ApplicationLinkRow {
  company_name: string;
  created_at: string;
  deleted_at: string | null;
  expires_at: string;
  id: number;
  label: string;
  project_ids: string;
  role: string | null;
  slug: string;
  summary_preset: string;
}

export interface ApplicationLinkStatsRow extends ApplicationLinkRow {
  avg_active_time: number | null;
  avg_article_progress: number | null;
  avg_dwell_time: number | null;
  avg_scroll_depth: number | null;
  interaction_count: number;
  interaction_labels: string | null;
  last_seen_at: string | null;
  sessions: number;
  views: number;
}

export interface ApplicationLinkStats extends ApplicationLink {
  avgActiveTime: number;
  avgArticleProgress: number;
  avgDwellTime: number;
  avgScrollDepth: number;
  interactionCount: number;
  interactionLabels: string[];
  lastSeenAt: string | null;
  sessions: number;
  views: number;
}

export const APPLICATION_LINK_TTL_DAYS = 60;

const APPLICATION_SLUG_ALPHABET = '23456789abcdefghijkmnopqrstuvwxyz';

export const toSqlDateTime = (date: Date): string =>
  date.toISOString().replace('T', ' ').slice(0, 19);

const UINT32_RANGE = 2 ** 32;
// Draws at or above the largest multiple of the alphabet size are rejected; mapping them with `%`
// would make the first characters of the alphabet slightly more likely.
const APPLICATION_SLUG_DRAW_LIMIT =
  UINT32_RANGE - (UINT32_RANGE % APPLICATION_SLUG_ALPHABET.length);

export const generateApplicationSlug = (): string => {
  const characters: string[] = [];

  while (characters.length < APPLICATION_SLUG_LENGTH) {
    const values = crypto.getRandomValues(
      new Uint32Array(APPLICATION_SLUG_LENGTH - characters.length),
    );

    for (const value of values) {
      if (value < APPLICATION_SLUG_DRAW_LIMIT) {
        characters.push(APPLICATION_SLUG_ALPHABET[value % APPLICATION_SLUG_ALPHABET.length]);
      }
    }
  }

  return characters.join('');
};

const parseProjectIds = (value: string): string[] => {
  try {
    const parsed: unknown = JSON.parse(value);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
};

export const normalizeApplicationProjectIds = (projectIds: readonly string[]): string[] =>
  normalizeApplicationProjectIdentifiers(projectIds);

export const toApplicationLink = (row: ApplicationLinkRow): ApplicationLink => ({
  companyName: row.company_name,
  createdAt: row.created_at,
  expiresAt: row.expires_at,
  id: row.id,
  label: row.label,
  projectIds: normalizeApplicationProjectIds(parseProjectIds(row.project_ids)),
  role: row.role === 'web' || row.role === 'mobile' || row.role === 'ai' ? row.role : null,
  slug: row.slug,
  summaryPreset:
    row.summary_preset === 'ops-data' ||
    row.summary_preset === 'web' ||
    row.summary_preset === 'rn' ||
    row.summary_preset === 'web-rn' ||
    row.summary_preset === 'ai'
      ? row.summary_preset
      : 'default',
});

export const toApplicationLinkStats = (row: ApplicationLinkStatsRow): ApplicationLinkStats => ({
  ...toApplicationLink(row),
  avgActiveTime: row.avg_active_time ?? 0,
  avgArticleProgress: row.avg_article_progress ?? 0,
  avgDwellTime: row.avg_dwell_time ?? 0,
  avgScrollDepth: row.avg_scroll_depth ?? 0,
  interactionCount: row.interaction_count ?? 0,
  interactionLabels: row.interaction_labels
    ? row.interaction_labels.split(',').filter(Boolean)
    : [],
  lastSeenAt: row.last_seen_at,
  sessions: row.sessions,
  views: row.views,
});
