import { cloudflare } from '@cloudflare/vite-plugin';
import babel from '@rolldown/plugin-babel';
import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import { kvDataAdapter } from '@vinext/cloudflare/cache/kv-data-adapter';
import { workersCacheCdnAdapter } from '@vinext/cloudflare/cache/workers-cache-cdn-adapter';
import { imagesOptimizer } from '@vinext/cloudflare/images/images-optimizer';
import { reactCompilerPreset } from '@vitejs/plugin-react';
import vinext from 'vinext';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    vanillaExtractPlugin(),
    vinext({
      cache: {
        cdn: workersCacheCdnAdapter(),
        data: kvDataAdapter({ binding: 'VINEXT_KV_CACHE' }),
      },
      images: {
        optimizer: imagesOptimizer(),
      },
    }),
    babel({ presets: [reactCompilerPreset()] }),
    // Worker settings come from cloudflare.config.ts, evaluated in the Vite mode.
    cloudflare({
      viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
    }),
  ],
});
