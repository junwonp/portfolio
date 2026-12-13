import { readFileSync } from 'node:fs';

import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import {
  getCacheControlForPath,
  getContentSecurityPolicyForPath,
  getDefaultLocaleRedirectPathname,
  getDefaultLocaleRewritePathname,
  getResumeRewritePathname,
  proxy,
  ROBOTS_TAG_EXCLUDED,
} from '@/proxy';

describe('getCacheControlForPath', () => {
  it('keeps assets cacheable for a long time', () => {
    expect(getCacheControlForPath('/fonts/GeistMono[wght].woff2')).toBe(
      'public, max-age=31536000, immutable',
    );
  });

  it('serves public pages through a short CDN cache window', () => {
    expect(getCacheControlForPath('/projects/agentic-workflow')).toBe(
      'public, max-age=0, s-maxage=60, stale-while-revalidate=3600',
    );
    expect(getCacheControlForPath('/ko')).toBe(
      'public, max-age=0, s-maxage=60, stale-while-revalidate=3600',
    );
  });

  it('keeps private routes no-store', () => {
    expect(getCacheControlForPath('/admin')).toBe('private, no-cache, no-store, must-revalidate');
    expect(getCacheControlForPath('/resume')).toBe('private, no-cache, no-store, must-revalidate');
    expect(getCacheControlForPath('/a')).toBe('private, no-cache, no-store, must-revalidate');
  });

  it.each([
    '/application-slug',
    '/ko/application-slug',
    '/en/application-slug/',
    '/r/application-slug',
    '/ko/r/application-slug',
    '/en/r/application-slug/',
  ])('never caches revocable application link %s', (pathname) => {
    expect(getCacheControlForPath(pathname)).toBe('private, no-cache, no-store, must-revalidate');
  });

  it.each(['/privacy', '/en/privacy', '/opengraph-image', '/en'])(
    'preserves caching for fixed public route %s',
    (pathname) => {
      expect(getCacheControlForPath(pathname)).toContain('s-maxage=60');
    },
  );
});

describe('getContentSecurityPolicyForPath', () => {
  it('uses a per-request nonce on private routes', () => {
    const policy = getContentSecurityPolicyForPath('/a', 'some-nonce');

    expect(policy).toContain("script-src 'self' 'nonce-some-nonce'");
    expect(policy).not.toContain("script-src 'self' 'unsafe-inline'");
  });

  it('allows inline scripts on prerendered public pages', () => {
    const policy = getContentSecurityPolicyForPath('/ko/projects/aira', 'some-nonce');

    expect(policy).toContain("script-src 'self' 'unsafe-inline'");
    expect(policy).not.toContain('nonce');
  });

  it('allows the Cloudflare Web Analytics beacon on every path', () => {
    // Blocked by CSP, the beacon fails silently: no console error in the app and
    // no data in Web Analytics, so only a test keeps this origin in place.
    for (const pathname of ['/a', '/ko/projects/aira']) {
      expect(getContentSecurityPolicyForPath(pathname, 'some-nonce')).toContain(
        'https://static.cloudflareinsights.com',
      );
    }
  });
});

describe('search indexing policy', () => {
  it('excludes every response from search indexes', () => {
    expect(ROBOTS_TAG_EXCLUDED).toBe('noindex, nofollow');
  });

  it('keeps crawling allowed so the noindex directive stays discoverable', () => {
    expect(readDisallowedPrefixesForAllAgents()).not.toContain('/');
  });

  it('disallows the application-link namespace', () => {
    expect(readDisallowedPrefixesForAllAgents()).toContain('/r/');
  });
});

describe('getDefaultLocaleRedirectPathname', () => {
  it('redirects Korean-prefixed URLs to the no-prefix canonical path', () => {
    expect(getDefaultLocaleRedirectPathname('/ko')).toBe('/');
    expect(getDefaultLocaleRedirectPathname('/ko/projects/aira')).toBe('/projects/aira');
  });

  it('does not redirect no-prefix or English-prefixed URLs', () => {
    expect(getDefaultLocaleRedirectPathname('/projects/aira')).toBeNull();
    expect(getDefaultLocaleRedirectPathname('/en/projects/aira')).toBeNull();
  });
});

describe('getDefaultLocaleRewritePathname', () => {
  it('maps public Korean portfolio paths to the internal locale segment', () => {
    expect(getDefaultLocaleRewritePathname('/')).toBe('/ko');
    expect(getDefaultLocaleRewritePathname('/projects/aira')).toBe('/ko/projects/aira');
    expect(getDefaultLocaleRewritePathname('/privacy')).toBe('/ko/privacy');
    expect(getDefaultLocaleRewritePathname('/application-slug')).toBe('/ko/application-slug');
    expect(getDefaultLocaleRewritePathname('/r/application-slug')).toBe('/ko/r/application-slug');
    expect(getDefaultLocaleRewritePathname('/r/application-slug/')).toBe('/ko/r/application-slug/');
  });

  it('leaves explicit locale paths unchanged', () => {
    expect(getDefaultLocaleRewritePathname('/en')).toBeNull();
    expect(getDefaultLocaleRewritePathname('/en/projects/aira')).toBeNull();
    expect(getDefaultLocaleRewritePathname('/ko')).toBeNull();
    expect(getDefaultLocaleRewritePathname('/ko/projects/aira')).toBeNull();
  });

  it.each([
    '/_next',
    '/_next/data/build-id/index.json',
    '/favicon.ico',
    '/api',
    '/api/analytics',
    '/a',
    '/a/applications',
    '/admin',
    '/admin/settings',
    '/portfolio',
    '/portfolio/anything',
    '/print',
    '/print/portfolio',
    '/resume',
    '/resume/download',
    '/fonts/GeistMono[wght].woff2',
    '/images/preview.webp',
    '/certificates/example.pdf',
  ])('does not rewrite reserved path %s', (pathname) => {
    expect(getDefaultLocaleRewritePathname(pathname)).toBeNull();
  });

  it('does not rewrite static files while preserving route-like dotted segments', () => {
    expect(getDefaultLocaleRewritePathname('/robots.txt')).toBeNull();
    expect(getDefaultLocaleRewritePathname('/theme-initializer.js')).toBeNull();
    expect(getDefaultLocaleRewritePathname('/.well-known/security.txt')).toBeNull();
    expect(getDefaultLocaleRewritePathname('/.well-known')).toBe('/ko/.well-known');
  });

  it('does not rewrite unsupported route shapes or existing metadata routes', () => {
    expect(getDefaultLocaleRewritePathname('/foo/bar')).toBeNull();
    expect(getDefaultLocaleRewritePathname('/projects')).toBeNull();
    expect(getDefaultLocaleRewritePathname('/projects/aira/extra')).toBeNull();
    expect(getDefaultLocaleRewritePathname('/opengraph-image')).toBeNull();
    expect(getDefaultLocaleRewritePathname('/twitter-image')).toBeNull();
  });
});

describe('getResumeRewritePathname', () => {
  it('serves the printable resume at the resume subdomain root', () => {
    expect(getResumeRewritePathname('resume.junwon.dev', '/')).toBe('/resume');
    expect(getResumeRewritePathname('resume.junwon.dev:443', '/')).toBe('/resume');
  });

  it('leaves non-root resume subdomain paths and portfolio hosts unchanged', () => {
    expect(getResumeRewritePathname('resume.junwon.dev', '/projects/aira')).toBeNull();
    expect(getResumeRewritePathname('junwon.dev', '/')).toBeNull();
    expect(getResumeRewritePathname('localhost:3000', '/')).toBeNull();
  });
});

const readDisallowedPrefixesForAllAgents = (): string[] => {
  const robotsTxt = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
  const wildcardBlock = robotsTxt
    .split(/^User-agent:/m)
    .slice(1)
    .find((block) => block.trimStart().startsWith('*'));

  if (!wildcardBlock) {
    return [];
  }

  return wildcardBlock
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.toLowerCase().startsWith('disallow:'))
    .map((line) => line.slice('disallow:'.length).trim());
};

describe('proxy', () => {
  // vinext opts a request out of the shared (edge-cached) response stage as
  // soon as the proxy overrides request headers, so the locale must travel on
  // the response header only.
  it.each([
    ['https://junwon.dev/', 'ko'],
    ['https://junwon.dev/en', 'en'],
    ['https://junwon.dev/en/projects/aira', 'en'],
    ['https://junwon.dev/portfolio', 'ko'],
    ['https://resume.junwon.dev/', 'ko'],
  ])('forwards the locale for %s without overriding request headers', (url, locale) => {
    const request = new NextRequest(url, { headers: { host: new URL(url).host } });

    const response = proxy(request);

    expect(response.headers.get('x-locale')).toBe(locale);
    expect(response.headers.get('x-middleware-override-headers')).toBeNull();
    expect(
      [...response.headers.keys()].filter((name) => name.startsWith('x-middleware-request-')),
    ).toEqual([]);
  });
});
