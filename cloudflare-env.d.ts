// Binding and runtime types are generated from cloudflare.config.ts into
// `.cloudflare/types` (gitignored) by `vite dev`, `vite build`, and
// `pnpm cf-typegen`. This alias keeps the app's `CloudflareEnv` name stable.
interface CloudflareEnv extends Cloudflare.Env {}
