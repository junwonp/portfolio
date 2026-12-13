import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { RESERVED_APPLICATION_SLUGS } from '@/lib/utils/applicationSlug';

const APP_DIR = fileURLToPath(new URL('../../app', import.meta.url));
const NEXT_CONFIG_PATH = fileURLToPath(new URL('../../../next.config.ts', import.meta.url));
const ROUTE_FILE_PATTERN = /^(?:page|route)\.(?:js|jsx|md|mdx|ts|tsx)$/;
const REDIRECT_SOURCE_PATTERN = /source:\s*'\/([^'/]+)'/g;

const isRouteGroup = (name: string): boolean => name.startsWith('(') && name.endsWith(')');
const isDynamicSegment = (name: string): boolean => name.startsWith('[');
const isPrivateFolder = (name: string): boolean => name.startsWith('_');

const listDirectories = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

// Test files sit beside pages, so only real route entry points mark a directory as routable.
const containsRoute = (dir: string): boolean =>
  readdirSync(dir, { withFileTypes: true }).some((entry) =>
    entry.isDirectory()
      ? !isPrivateFolder(entry.name) && containsRoute(join(dir, entry.name))
      : ROUTE_FILE_PATTERN.test(entry.name),
  );

// Route groups add no URL segment, so their children are top-level too; dynamic segments such as
// `[locale]` are not names a slug could collide with, and their static children are not top-level.
const collectTopLevelRouteNames = (dir: string): string[] =>
  listDirectories(dir).flatMap((name) => {
    if (isRouteGroup(name)) {
      return collectTopLevelRouteNames(join(dir, name));
    }
    if (isDynamicSegment(name) || isPrivateFolder(name)) {
      return [];
    }
    return containsRoute(join(dir, name)) ? [name] : [];
  });

const collectRedirectSourceNames = (): string[] =>
  Array.from(readFileSync(NEXT_CONFIG_PATH, 'utf8').matchAll(REDIRECT_SOURCE_PATTERN), (match) =>
    match[1].toLowerCase(),
  );

describe('RESERVED_APPLICATION_SLUGS route coverage', () => {
  it('finds the top-level routes of the app tree', () => {
    // Guards the walker itself: an empty result would make the coverage test pass vacuously.
    expect(collectTopLevelRouteNames(APP_DIR)).toEqual(
      expect.arrayContaining(['a', 'api', 'portfolio', 'print', 'resume']),
    );
  });

  it('finds both static redirect sources in next.config.ts', () => {
    expect(collectRedirectSourceNames()).toEqual(['github', 'linkedin']);
  });

  it('reserves every top-level route and redirect source name', () => {
    const topLevelNames = [...collectTopLevelRouteNames(APP_DIR), ...collectRedirectSourceNames()];
    const unreserved = topLevelNames.filter((name) => !RESERVED_APPLICATION_SLUGS.has(name));

    expect(unreserved).toEqual([]);
  });
});
