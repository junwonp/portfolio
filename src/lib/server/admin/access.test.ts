import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  getAdminAccessDecision,
  getCloudflareAccessConfig,
  isAdminWriteEnabled,
  resetAccessJwksCache,
  verifyCloudflareAccessJwt,
} from '@/lib/server/admin/access';

const encodeJwtPart = (value: Record<string, unknown>): string =>
  Buffer.from(JSON.stringify(value)).toString('base64url');

const signAccessJwt = async ({
  aud,
  email = 'owner@example.com',
  exp = Math.floor(Date.now() / 1000) + 60,
  iss = 'https://team.cloudflareaccess.com',
  kid = 'test-key',
}: {
  aud: string | string[];
  email?: string;
  // `null` omits the claim so a token without an expiry can be signed.
  exp?: number | null;
  iss?: string;
  kid?: string;
}) => {
  const keyPair = await crypto.subtle.generateKey(
    {
      hash: 'SHA-256',
      modulusLength: 2048,
      name: 'RSASSA-PKCS1-v1_5',
      publicExponent: new Uint8Array([1, 0, 1]),
    },
    true,
    ['sign', 'verify'],
  );
  const publicJwk = (await crypto.subtle.exportKey('jwk', keyPair.publicKey)) as JsonWebKey & {
    kid?: string;
  };
  publicJwk.alg = 'RS256';
  publicJwk.kid = kid;
  publicJwk.use = 'sig';

  const encodedHeader = encodeJwtPart({ alg: 'RS256', kid });
  const encodedPayload = encodeJwtPart({
    aud,
    email,
    ...(exp === null ? {} : { exp }),
    iss,
    nbf: Math.floor(Date.now() / 1000) - 60,
    type: 'app',
  });
  const signedData = `${encodedHeader}.${encodedPayload}`;
  const signature = await crypto.subtle.sign(
    { name: 'RSASSA-PKCS1-v1_5' },
    keyPair.privateKey,
    new TextEncoder().encode(signedData),
  );

  return {
    publicJwk,
    token: `${signedData}.${Buffer.from(signature).toString('base64url')}`,
  };
};

const ACCESS_CONFIG = {
  policyAudiences: ['test-aud'],
  teamDomain: 'https://team.cloudflareaccess.com',
};

const createJwksFetcher = (keys: readonly JsonWebKey[]) =>
  vi.fn(async () => new Response(JSON.stringify({ keys }), { status: 200 }));

beforeEach(() => {
  // The JWKS cache is per isolate; every test starts cold so keys never leak between tests.
  resetAccessJwksCache();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('getCloudflareAccessConfig', () => {
  it('parses comma-separated Access audience values', () => {
    expect(
      getCloudflareAccessConfig({
        CF_ACCESS_AUD: 'aud-one, aud-two',
        CF_ACCESS_TEAM_DOMAIN: 'https://team.cloudflareaccess.com/',
      }),
    ).toEqual({
      policyAudiences: ['aud-one', 'aud-two'],
      teamDomain: 'https://team.cloudflareaccess.com',
    });
  });
});

describe('getAdminAccessDecision', () => {
  it('rejects production requests that only spoof a Cloudflare Access email header', () => {
    expect(
      getAdminAccessDecision({
        isAccessConfigured: true,
        isAccessJwtValid: false,
        isAdminCookieSet: false,
        isDev: false,
        userEmail: 'attacker@example.com',
      }),
    ).toMatchObject({
      isAuthorized: false,
      shouldClearAdminCookie: false,
      shouldSetAdminCookie: false,
      shouldSetAdminSessionCookie: false,
      shouldSetOwnerDeviceCookie: false,
    });
  });

  it('authorizes production requests and requests a local session when Access JWT verification passes', () => {
    expect(
      getAdminAccessDecision({
        accessEmail: 'owner@example.com',
        isAccessConfigured: true,
        isAccessJwtValid: true,
        isAdminCookieSet: false,
        isAdminSessionValid: false,
        isDev: false,
        userEmail: 'owner@example.com',
      }),
    ).toMatchObject({
      isAuthorized: true,
      shouldSetAdminCookie: false,
      shouldSetAdminSessionCookie: true,
      shouldSetOwnerDeviceCookie: true,
    });
  });

  it('fails closed in production when Access verification is not configured', () => {
    expect(
      getAdminAccessDecision({
        isAccessConfigured: false,
        isAccessJwtValid: false,
        isAdminCookieSet: true,
        isAdminSessionValid: false,
        isDev: false,
        userEmail: 'owner@example.com',
      }),
    ).toMatchObject({
      isAuthorized: false,
      shouldClearAdminCookie: true,
    });
  });

  it('authorizes production requests when a signed admin session is valid', () => {
    expect(
      getAdminAccessDecision({
        isAccessConfigured: false,
        isAccessJwtValid: false,
        isAdminCookieSet: false,
        isAdminSessionValid: true,
        isDev: false,
        userEmail: null,
      }),
    ).toMatchObject({
      isAuthorized: true,
      shouldSetAdminCookie: false,
      shouldSetOwnerDeviceCookie: false,
    });
  });

  it('treats Cloudflare Access JWKS fetch failures as invalid JWTs', async () => {
    const token = [
      encodeJwtPart({ alg: 'RS256', kid: 'test-key' }),
      encodeJwtPart({
        aud: 'test-aud',
        exp: Math.floor(Date.now() / 1000) + 60,
        iss: 'https://team.cloudflareaccess.com',
      }),
      'signature',
    ].join('.');

    await expect(
      verifyCloudflareAccessJwt({
        config: {
          policyAudiences: ['test-aud'],
          teamDomain: 'https://team.cloudflareaccess.com',
        },
        fetcher: (async () => {
          throw new Error('network failure');
        }) as typeof fetch,
        token,
      }),
    ).resolves.toBeNull();
  });

  it('returns verified claims when any configured audience matches', async () => {
    const { publicJwk, token } = await signAccessJwt({
      aud: ['aud-two'],
      email: 'owner@example.com',
    });

    await expect(
      verifyCloudflareAccessJwt({
        config: {
          policyAudiences: ['aud-one', 'aud-two'],
          teamDomain: 'https://team.cloudflareaccess.com',
        },
        fetcher: (async () =>
          new Response(JSON.stringify({ keys: [publicJwk] }), {
            status: 200,
          })) as typeof fetch,
        token,
      }),
    ).resolves.toMatchObject({
      email: 'owner@example.com',
    });
  });
});

describe('verifyCloudflareAccessJwt', () => {
  const LONG_EXP = Math.floor(Date.now() / 1000) + 60 * 60;
  const t0 = new Date();
  const msAfterStart = (ms: number) => new Date(t0.getTime() + ms);

  it('rejects a signed token without an exp claim before fetching keys', async () => {
    const { publicJwk, token } = await signAccessJwt({ aud: 'test-aud', exp: null });
    const fetcher = createJwksFetcher([publicJwk]);

    await expect(
      verifyCloudflareAccessJwt({
        config: ACCESS_CONFIG,
        fetcher: fetcher as unknown as typeof fetch,
        now: t0,
        token,
      }),
    ).resolves.toBeNull();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('reuses the cached key set for a second verification', async () => {
    const { publicJwk, token } = await signAccessJwt({ aud: 'test-aud', exp: LONG_EXP });
    const fetcher = createJwksFetcher([publicJwk]);
    const verify = (now: Date) =>
      verifyCloudflareAccessJwt({
        config: ACCESS_CONFIG,
        fetcher: fetcher as unknown as typeof fetch,
        now,
        token,
      });

    await expect(verify(t0)).resolves.toMatchObject({ email: 'owner@example.com' });
    await expect(verify(msAfterStart(60_000))).resolves.toMatchObject({
      email: 'owner@example.com',
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('refetches the key set once its 10-minute TTL has passed', async () => {
    const { publicJwk, token } = await signAccessJwt({ aud: 'test-aud', exp: LONG_EXP });
    const fetcher = createJwksFetcher([publicJwk]);
    const verify = (now: Date) =>
      verifyCloudflareAccessJwt({
        config: ACCESS_CONFIG,
        fetcher: fetcher as unknown as typeof fetch,
        now,
        token,
      });

    await verify(t0);
    await expect(verify(msAfterStart(10 * 60_000 + 1))).resolves.toMatchObject({
      email: 'owner@example.com',
    });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('refetches once for an unknown kid and then rate-limits further refetches', async () => {
    const known = await signAccessJwt({ aud: 'test-aud', exp: LONG_EXP });
    const unknown = await signAccessJwt({ aud: 'test-aud', exp: LONG_EXP, kid: 'unknown-key' });
    const fetcher = createJwksFetcher([known.publicJwk]);
    const verify = (token: string, now: Date) =>
      verifyCloudflareAccessJwt({
        config: ACCESS_CONFIG,
        fetcher: fetcher as unknown as typeof fetch,
        now,
        token,
      });

    await verify(known.token, t0);
    expect(fetcher).toHaveBeenCalledTimes(1);

    await expect(verify(unknown.token, msAfterStart(31_000))).resolves.toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(2);

    await expect(verify(unknown.token, msAfterStart(32_000))).resolves.toBeNull();
    await expect(verify(unknown.token, msAfterStart(60_000))).resolves.toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(2);

    await expect(verify(unknown.token, msAfterStart(62_000))).resolves.toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it('accepts a rotated key picked up by the unknown-kid refetch', async () => {
    const original = await signAccessJwt({ aud: 'test-aud', exp: LONG_EXP });
    const rotated = await signAccessJwt({ aud: 'test-aud', exp: LONG_EXP, kid: 'rotated-key' });
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ keys: [original.publicJwk] }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ keys: [original.publicJwk, rotated.publicJwk] }), {
          status: 200,
        }),
      );
    const verify = (token: string, now: Date) =>
      verifyCloudflareAccessJwt({
        config: ACCESS_CONFIG,
        fetcher: fetcher as unknown as typeof fetch,
        now,
        token,
      });

    await verify(original.token, t0);
    await expect(verify(rotated.token, msAfterStart(31_000))).resolves.toMatchObject({
      email: 'owner@example.com',
    });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('does not cache a failed key-set response', async () => {
    const { publicJwk, token } = await signAccessJwt({ aud: 'test-aud', exp: LONG_EXP });
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response('unavailable', { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ keys: [publicJwk] }), { status: 200 }));
    const verify = () =>
      verifyCloudflareAccessJwt({
        config: ACCESS_CONFIG,
        fetcher: fetcher as unknown as typeof fetch,
        now: t0,
        token,
      });

    await expect(verify()).resolves.toBeNull();
    await expect(verify()).resolves.toMatchObject({ email: 'owner@example.com' });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});

describe('isAdminWriteEnabled', () => {
  it('keeps development deploys read-only even if writes are explicitly enabled', () => {
    vi.stubEnv('NODE_ENV', 'production');

    expect(
      isAdminWriteEnabled({
        APP_ENV: 'development',
        ALLOW_ADMIN_WRITES: 'true',
      }),
    ).toBe(false);
  });

  it('allows local development writes when explicitly enabled for development', () => {
    vi.stubEnv('NODE_ENV', 'development');

    expect(
      isAdminWriteEnabled({
        APP_ENV: 'development',
        ALLOW_ADMIN_WRITES: 'true',
      }),
    ).toBe(true);
  });

  it('allows local writes by default when APP_ENV is local', () => {
    expect(
      isAdminWriteEnabled({
        APP_ENV: 'local',
      }),
    ).toBe(true);
  });
});
