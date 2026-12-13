import type { Metadata } from 'next';

import { labelsMap } from '@/lib/portfolio/labels';

// Not-found boundaries only accept a static metadata object and layout
// metadata does not reach them, so the title carries both languages.
export const notFoundMetadata = {
  title: `404 · ${labelsMap.ko.pageNotFound} / ${labelsMap.en.pageNotFound}`,
  description: '요청한 페이지를 찾을 수 없습니다. The requested page could not be found.',
} satisfies Metadata;
