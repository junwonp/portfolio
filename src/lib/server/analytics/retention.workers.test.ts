// @module-tag runtime
import { env } from 'cloudflare:workers';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import {
  purgeExpiredVisitRecords,
  resetVisitRetentionState,
  VISIT_RETENTION_DAYS,
} from '@/lib/server/analytics/retention';
import { applyDeployedSchema } from '@/lib/server/infrastructure/testD1Schema';

const db = env.portfolio_db;
const DAY_MS = 24 * 60 * 60 * 1000;

const insertSession = async (id: string, ageDays: number): Promise<void> => {
  await db
    .prepare(
      `INSERT INTO user_sessions (id, is_admin, created_at) VALUES (?, 0, datetime('now', ?))`,
    )
    .bind(id, `-${ageDays} days`)
    .run();
  await db.prepare(`INSERT INTO page_views (session_id, path) VALUES (?, '/')`).bind(id).run();
};

const insertLinkVisit = async (sessionId: string, ageDays: number): Promise<void> => {
  const link = await db
    .prepare(
      `INSERT INTO application_links (slug, label, company_name, expires_at)
       VALUES (?, 'Label', 'Acme Corp', datetime('now', '+1 day'))
       RETURNING id`,
    )
    .bind(sessionId)
    .first<{ id: number }>();
  await db
    .prepare(
      `INSERT INTO application_link_visits (session_id, application_link_id, created_at)
       VALUES (?, ?, datetime('now', ?))`,
    )
    .bind(sessionId, link?.id ?? 0, `-${ageDays} days`)
    .run();
};

const count = async (table: string, sessionId: string): Promise<number> => {
  const column = table === 'user_sessions' ? 'id' : 'session_id';
  const row = await db
    .prepare(`SELECT count(*) AS total FROM ${table} WHERE ${column} = ?`)
    .bind(sessionId)
    .first<{ total: number }>();
  return row?.total ?? 0;
};

describe('purgeExpiredVisitRecords', () => {
  beforeAll(async () => {
    await applyDeployedSchema(db);
  });

  beforeEach(async () => {
    resetVisitRetentionState();
    await db.prepare('DELETE FROM user_sessions').run();
    await db.prepare('DELETE FROM application_links').run();
  });

  it('deletes sessions past the retention window together with their page views', async () => {
    await insertSession('expired', VISIT_RETENTION_DAYS + 1);
    await insertSession('recent', VISIT_RETENTION_DAYS - 1);

    await purgeExpiredVisitRecords(db);

    expect(await count('user_sessions', 'expired')).toBe(0);
    expect(await count('page_views', 'expired')).toBe(0);
    expect(await count('user_sessions', 'recent')).toBe(1);
    expect(await count('page_views', 'recent')).toBe(1);
  });

  it('measures a session that arrived through an application link from the link visit', async () => {
    await insertSession('opened-recently', VISIT_RETENTION_DAYS + 30);
    await insertSession('opened-long-ago', VISIT_RETENTION_DAYS + 30);
    await insertLinkVisit('opened-recently', VISIT_RETENTION_DAYS - 1);
    await insertLinkVisit('opened-long-ago', VISIT_RETENTION_DAYS + 1);

    await purgeExpiredVisitRecords(db);

    expect(await count('user_sessions', 'opened-recently')).toBe(1);
    expect(await count('application_link_visits', 'opened-recently')).toBe(1);
    expect(await count('user_sessions', 'opened-long-ago')).toBe(0);
    expect(await count('application_link_visits', 'opened-long-ago')).toBe(0);
  });

  it('runs at most once a day per isolate', async () => {
    const startMs = Date.now();
    await purgeExpiredVisitRecords(db, startMs);
    await insertSession('expired-later', VISIT_RETENTION_DAYS + 1);

    await purgeExpiredVisitRecords(db, startMs + DAY_MS - 1);
    expect(await count('user_sessions', 'expired-later')).toBe(1);

    await purgeExpiredVisitRecords(db, startMs + DAY_MS);
    expect(await count('user_sessions', 'expired-later')).toBe(0);
  });
});
