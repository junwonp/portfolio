import createMDX from '@next/mdx';
import type { NextConfig } from 'next';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';

import rehypeHeadingIds from './src/lib/mdx/rehypeHeadingIds';
import rehypeTableLabels from './src/lib/mdx/rehypeTableLabels';

const nextConfig: NextConfig = {
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  reactCompiler: true,
  experimental: {
    // Several root layouts and no app/layout.tsx: unmatched URLs need their own
    // document (app/global-not-found.tsx).
    globalNotFound: true,
  },
  async redirects() {
    return [
      {
        source: '/github',
        destination: 'https://github.com/junwonp',
        permanent: false,
      },
      {
        source: '/linkedin',
        destination: 'https://www.linkedin.com/in/junwonp',
        permanent: false,
      },
    ];
  },
};

const withMDX = createMDX({
  options: {
    rehypePlugins: [rehypeHeadingIds, rehypeTableLabels],
    remarkPlugins: [remarkGfm, remarkFrontmatter, remarkMdxFrontmatter],
  },
});

export default withMDX(nextConfig);
