// @module-tag runtime
import { env } from 'cloudflare:workers';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { getAdminDashboardData } from '@/lib/server/admin/dashboardData';
import { applyDeployedSchema } from '@/lib/server/infrastructure/testD1Schema';

// The catalog imports project `.mdx` files the workers project has no loader for; ids pass through unchanged here.
vi.mock('@/lib/portfolio/catalog', () => ({
  normalizeApplicationProjectIdentifiers: (projectIds: readonly string[]) => [...projectIds],
}));

const db = env.portfolio_db;

// With `today` on 2026-06-29 the 7-day range is 2026-06-23..2026-06-29 (UTC). The rows sit on the
// seconds either side of both edges, in the `YYYY-MM-DD HH:MM:SS` form CURRENT_TIMESTAMP writes.
const TODAY = new Date('2026-06-29T12:00:00.000Z');
const BEFORE_START = '2026-06-22 23:59:59';
const FIRST_SECOND_OF_START = '2026-06-23 00:00:00';
const LAST_SECOND_OF_END = '2026-06-29 23:59:59';
const FIRST_SECOND_AFTER_END = '2026-06-30 00:00:00';
const BOUNDARY_TIMESTAMPS = [
  BEFORE_START,
  FIRST_SECOND_OF_START,
  LAST_SECOND_OF_END,
  FIRST_SECOND_AFTER_END,
];

const SESSION_ID = 'boundary-session';
let applicationLinkId = 0;

const seedBoundaryRows = async (): Promise<void> => {
  await db.prepare('INSERT INTO user_sessions (id, is_admin) VALUES (?, 0)').bind(SESSION_ID).run();
  const link = await db
    .prepare(
      `INSERT INTO application_links (slug, label, company_name, expires_at)
       VALUES ('boundary', 'Boundary', 'Acme Corp', datetime('now', '+1 day'))
       RETURNING id`,
    )
    .first<{ id: number }>();
  applicationLinkId = link?.id ?? 0;
  await db
    .prepare('INSERT INTO application_link_visits (session_id, application_link_id) VALUES (?, ?)')
    .bind(SESSION_ID, applicationLinkId)
    .run();

  await db.batch(
    BOUNDARY_TIMESTAMPS.flatMap((createdAt) => [
      db
        .prepare('INSERT INTO page_views (session_id, path, created_at) VALUES (?, ?, ?)')
        .bind(SESSION_ID, `/at/${createdAt}`, createdAt),
      db
        .prepare(
          `INSERT INTO web_vitals
             (session_id, path, metric_id, metric_name, value, delta, rating, navigation_type, created_at)
           VALUES (?, '/', ?, 'LCP', 1000, 1000, 'good', 'navigate', ?)`,
        )
        .bind(SESSION_ID, `metric-${createdAt}`, createdAt),
      db
        .prepare(
          `INSERT INTO analytics_interactions
             (session_id, path, interaction_type, interaction_label, action, created_at)
           VALUES (?, '/', 'locale_switch', 'en', 'click', ?)`,
        )
        .bind(SESSION_ID, createdAt),
    ]),
  );
};

const loadDashboard = (searchParams: Record<string, string>) =>
  getAdminDashboardData({
    applicationProjectOptions: [],
    db,
    searchParams,
    today: TODAY,
    writesEnabled: false,
  });

const sumViews = (points: { views: number }[]): number =>
  points.reduce((total, point) => total + point.views, 0);

beforeAll(async () => {
  await applyDeployedSchema(db);
  await seedBoundaryRows();
});

describe('dashboard date-range filters', () => {
  it('counts only rows from the first second of the start day to the last second of the end day', async () => {
    const data = await loadDashboard({ range: '7d' });

    expect(data.dailyChart.find((point) => point.date === '2026-06-23')?.views).toBe(1);
    expect(data.dailyChart.find((point) => point.date === '2026-06-29')?.views).toBe(1);
    expect(sumViews(data.dailyChart)).toBe(2);
    expect(data.webVitals).toEqual([expect.objectContaining({ metricName: 'LCP', samples: 2 })]);
    expect(data.localeSwitches).toEqual([{ count: 2, label: 'en' }]);
  });

  it('applies the same edges when the dashboard is filtered to one application link', async () => {
    const data = await loadDashboard({ linkId: String(applicationLinkId), range: '7d' });

    expect(data.selectedApplicationLinkId).toBe(String(applicationLinkId));
    expect(sumViews(data.dailyChart)).toBe(2);
    expect(data.webVitals).toEqual([expect.objectContaining({ metricName: 'LCP', samples: 2 })]);
  });

  it('excludes the first second after the range from the monthly bucket that contains it', async () => {
    // The 1-year range ends 2026-06-29, but its last bucket is all of 2026-06, so a leak past the
    // end edge would show up here even though the daily chart would drop it.
    const data = await loadDashboard({ range: '1y' });

    expect(data.dailyChart.find((point) => point.date === '2026-06')?.views).toBe(3);
  });
});

describe('revoked application links', () => {
  // Runs last: revoking the link must block access (store lookups filter on
  // `deleted_at`) without erasing which link a recorded visit came through.
  it('keeps the link label on recorded sessions after the link is revoked', async () => {
    await db
      .prepare("UPDATE application_links SET deleted_at = datetime('now') WHERE id = ?")
      .bind(applicationLinkId)
      .run();

    const data = await loadDashboard({ range: '7d' });
    const session = data.sessions.find((row) => row.id === SESSION_ID);

    expect(session?.applicationLinkLabel).toBeTruthy();
    expect(session?.isApplicationLinkActive).toBe(false);
    expect(data.applicationLinks.some((link) => link.id === applicationLinkId)).toBe(false);
  });
});
