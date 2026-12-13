import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// vinext stores a page in its shared edge cache only when the render is static.
// A request read (`headers()`, `cookies()`) anywhere on a public page's layout
// path marks every page under it dynamic, which is exactly how the old root
// layout left the whole site uncached. app/global-not-found.tsx may read the
// request: it only renders 404s, which are never cached.
const SRC_DIR = fileURLToPath(new URL('..', import.meta.url));
const APP_DIR = fileURLToPath(new URL('.', import.meta.url));

const PUBLIC_DOCUMENT_ENTRIES = [
  '_components/RootDocument.tsx',
  '(portfolio)/[locale]/layout.tsx',
  '(portfolio)/[locale]/not-found.tsx',
  '(portfolio)/not-found.tsx',
  '(site)/layout.tsx',
];

const IMPORT_SPECIFIER_PATTERN = /(?:\bfrom|\bimport)\s*\(?\s*['"]([^'"]+)['"]/g;
const REQUEST_API_MODULES = new Set(['next/headers']);
const CANDIDATE_SUFFIXES = ['', '.ts', '.tsx', '.css.ts', '/index.ts', '/index.tsx'];

const isFile = (path: string): boolean => existsSync(path) && statSync(path).isFile();

const resolveLocalImport = (fromFile: string, specifier: string): string | null => {
  let base: string;
  if (specifier.startsWith('@/')) {
    base = join(SRC_DIR, specifier.slice(2));
  } else if (specifier.startsWith('.')) {
    base = join(dirname(fromFile), specifier);
  } else {
    return null;
  }

  // Plain stylesheets, MDX and JSON carry no request reads, so only TS modules are followed.
  const match = CANDIDATE_SUFFIXES.map((suffix) => `${base}${suffix}`).find(
    (candidate) => /\.tsx?$/.test(candidate) && isFile(candidate),
  );
  return match ?? null;
};

const findRequestApiImports = (entry: string): string[] => {
  const visited = new Set<string>();
  const offenders: string[] = [];
  const pending = [join(APP_DIR, entry)];

  while (pending.length > 0) {
    const file = pending.pop() as string;
    if (visited.has(file)) continue;
    visited.add(file);

    for (const [, specifier] of readFileSync(file, 'utf8').matchAll(IMPORT_SPECIFIER_PATTERN)) {
      if (REQUEST_API_MODULES.has(specifier)) {
        offenders.push(`${relative(SRC_DIR, file)} imports ${specifier}`);
        continue;
      }
      const resolved = resolveLocalImport(file, specifier);
      if (resolved) pending.push(resolved);
    }
  }

  return offenders;
};

describe('public document request independence', () => {
  it.each(PUBLIC_DOCUMENT_ENTRIES)('%s reaches no request API', (entry) => {
    expect(findRequestApiImports(entry)).toEqual([]);
  });

  it('detects a request API import, so the guard cannot pass vacuously', () => {
    expect(findRequestApiImports('global-not-found.tsx')).toEqual([
      'app/global-not-found.tsx imports next/headers',
    ]);
  });
});
