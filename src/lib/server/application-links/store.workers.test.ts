// @module-tag runtime
import { env } from 'cloudflare:workers';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { getActiveApplicationLinkBySlug } from '@/lib/server/application-links/store';
import { applyDeployedSchema } from '@/lib/server/infrastructure/testD1Schema';

// The catalog imports project `.mdx` files the workers project has no loader for; ids pass through unchanged here.
vi.mock('@/lib/portfolio/catalog', () => ({
  normalizeApplicationProjectIdentifiers: (projectIds: readonly string[]) => [...projectIds],
}));

const db = env.portfolio_db;

const insertLink = (slug: string) =>
  db
    .prepare(
      `INSERT INTO application_links (slug, label, company_name, expires_at)
       VALUES (?, 'Label', 'Acme Corp', datetime('now', '+1 day'))`,
    )
    .bind(slug)
    .run();

// Deliberately no analytics call: the runtime ALTERs must not be what makes these columns exist.
beforeAll(async () => {
  await applyDeployedSchema(db);
});

describe('application link lookup on a database created from schema.sql alone', () => {
  it('resolves an active link without the analytics schema migration having run', async () => {
    await insertLink('k7m2p9x4qa');

    await expect(getActiveApplicationLinkBySlug(db, 'k7m2p9x4qa')).resolves.toMatchObject({
      companyName: 'Acme Corp',
      slug: 'k7m2p9x4qa',
    });
  });

  it('keeps resolving a legacy 4-character slug', async () => {
    await insertLink('p48r');

    await expect(getActiveApplicationLinkBySlug(db, 'p48r')).resolves.toMatchObject({
      slug: 'p48r',
    });
  });

  it('declares the page_views previous_path column the analytics queries read', async () => {
    await expect(
      db.prepare('SELECT previous_path FROM page_views LIMIT 0').all(),
    ).resolves.toMatchObject({ success: true });
  });
});
