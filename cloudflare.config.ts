import { createWorkersCacheConfig } from '@vinext/cloudflare/cache/config';
import { bindings, defineConfig, defineWorker, exports } from 'cf/config';

// Single source of truth for both deployed shapes of the `portfolio` Worker:
// - production: every mode except `preview` (vite dev = `development`,
//   vitest = `test`, `vite build`/`cf deploy` = `production`).
// - preview: `--mode preview` (the develop branch upload), and any Worker
//   Preview build (`isPreview`), so a preview can never carry production vars
//   or write to the production KV cache or D1 database.
const PREVIEW_MODE = 'preview';

// Declares the Workers Cache entrypoints (`VinextCachedResponse`,
// `VinextUncachedResponse`) and the `CF_VERSION_METADATA` binding that
// `workersCacheCdnAdapter()` in vite.config.ts relies on.
const workersCache = await createWorkersCacheConfig();

export default defineConfig(({ mode, isPreview }) => {
  const isPreviewShape = isPreview || mode === PREVIEW_MODE;

  return {
    accountId: '963a4a044f575bdfe673802af1222f10',
    worker: defineWorker({
      name: 'portfolio',
      entrypoint: 'vinext/server/fetch-handler',
      compatibilityDate: '2026-06-17',
      compatibilityFlags: ['nodejs_compat', 'global_fetch_strictly_public'],
      assets: {
        notFoundHandling: 'none',
      },
      // Worker-level default stays on and the default entrypoint opts out, so
      // middleware and request-time routing run on every request while only
      // `VinextCachedResponse` is cached.
      cache: { enabled: true },
      exports: {
        ...workersCache.exports,
        default: exports.worker({ cache: { enabled: false } }),
      },
      // Custom domains are applied only by a production deploy; the preview
      // shape is uploaded as a version and never owns a route.
      domains: isPreviewShape ? undefined : ['junwon.dev', 'resume.junwon.dev'],
      workersDev: isPreviewShape,
      previewUrls: true,
      observability: { enabled: true },
      env: {
        ...workersCache.env,
        ASSETS: bindings.assets(),
        IMAGES: bindings.images(),
        VINEXT_KV_CACHE: bindings.kv({
          id: isPreviewShape
            ? '4e5d5aa8077a4e3d94175c14845346dd'
            : '3e1abd66f922442ea1112d74db04292c',
        }),
        portfolio_assets: bindings.r2({ name: 'portfolio-assets' }),
        // The preview shape gets its own database, so preview traffic and
        // preview bugs never reach production visit records. R2 stays shared:
        // previews only read the asset bucket.
        portfolio_db: isPreviewShape
          ? bindings.d1({
              id: '7b82b61b-693d-4d36-bda1-c7cf0f74e89d',
              name: 'portfolio-db-preview',
            })
          : bindings.d1({ id: '3c7cc643-2ad9-4c9a-97c3-2e2105b3e8ef', name: 'portfolio-db' }),
        // The preview shape has no analytics rate limiter, as before.
        ANALYTICS_RATE_LIMITER: isPreviewShape
          ? undefined
          : bindings.rateLimit({ namespace: '1001', simple: { limit: 120, period: 60 } }),
        APP_ENV: bindings.text(isPreviewShape ? 'development' : 'production'),
        ALLOW_ADMIN_WRITES: isPreviewShape ? bindings.text('false') : undefined,
        CF_ACCESS_AUD: bindings.text(
          isPreviewShape ? '' : '0008253a61605311c82bd5222a9822ae552fa6de48d15ec563a3531792c4bceb',
        ),
        CF_ACCESS_TEAM_DOMAIN: bindings.text(
          isPreviewShape ? '' : 'https://junwonp.cloudflareaccess.com',
        ),
        // Secrets (ADMIN_SESSION_SECRET) are set out of band and deliberately
        // not declared: uploads keep existing secret bindings.
      },
    }),
  };
});
