// Measures the built client bundle in the Cloudflare Build Output
// (`.cloudflare/output/`), so run `pnpm build` first.
// `running: false` skips Lighthouse-free headless-Chrome runtime timing from
// `@size-limit/time` (the preset-app addition); these are size budgets only.
// The first entry mirrors the landing page's first-load set: `vinext build`
// records the browser entry plus its preload modules in
// `bundle/vinext-client-assets.js` (rolldown runtime, framework, vinext,
// and the app entry chunk). Chunk file names are hash-only since vinext 1.3,
// so the set is read from that manifest instead of matched by name.
const WORKER_OUTPUT = '.cloudflare/output/v1/workers/default';
const { default: clientAssets } = await import(
  './.cloudflare/output/v1/workers/default/bundle/vinext-client-assets.js'
);
const firstLoadChunks = clientAssets.appBootstrapPreinitModules.map(
  (url) => `${WORKER_OUTPUT}/assets${url}`,
);

export default [
  {
    name: 'Landing page first-load JS',
    path: firstLoadChunks,
    gzip: true,
    limit: '160 kB',
    running: false,
  },
  {
    name: 'Client JS (all chunks)',
    path: `${WORKER_OUTPUT}/assets/_next/static/chunks/*.js`,
    gzip: true,
    limit: '280 kB',
    running: false,
  },
];
