import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  entry: [
    // vinext owns routing, so App Router file conventions are entry points.
    'src/app/**/{page,layout,route,default,not-found,global-not-found,error,global-error,loading,template,opengraph-image,twitter-image,icon,apple-icon,sitemap,robots,manifest}.{ts,tsx}',
    // Tool configs and every runnable script, including the ones only the
    // git hooks and CI call by path (privacy gate, print layout gate).
    '*.config.{ts,mjs,js}',
    'vitest.*.config.ts',
    'scripts/**/*.mjs',
    // Run by name rather than imported: bench and type tests.
    'src/**/*.bench.ts',
    'src/**/*.test-d.ts',
    // Referenced by src/app/_components/RootDocument.tsx as a script URL at runtime.
    'public/theme-initializer.js',
  ],
  project: ['src/**/*.{ts,tsx}', 'scripts/**/*.mjs'],
};

export default config;
