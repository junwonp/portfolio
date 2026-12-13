import rootConfig from './vitest.config.ts';
import nodeConfig from './vitest.node.config.ts';

// Stryker rewrites the same source file once per mutant and re-runs vitest in
// one process, but the node config's on-disk transform cache
// (`fsModuleCache`) would keep serving the pre-mutation module for
// every run after the first — every mutant would report as surviving. This
// config is the node project without that cache, used only by Stryker.
export default {
  ...nodeConfig,
  test: {
    ...nodeConfig.test,
    fsModuleCache: false,
    // Tags are declared on the root config; this standalone config must repeat
    // them or Vitest rejects every tagged test file.
    tags: rootConfig.test?.tags,
  },
};
