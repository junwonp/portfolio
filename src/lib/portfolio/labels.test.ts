import { describe, expect, it } from 'vitest';

import { formatLabel, labelsMap } from '@/lib/portfolio/labels';

describe('formatLabel', () => {
  it('fills every named placeholder in the template', () => {
    expect(formatLabel(labelsMap.ko.imagePosition, { index: 2, total: 6 })).toBe(
      '6장 중 2번째 이미지',
    );
    expect(formatLabel(labelsMap.en.photoCount, { count: 6 })).toBe('6 photos');
  });

  it('leaves a placeholder untouched when its value is missing', () => {
    expect(formatLabel('{alt} 크게 보기', {})).toBe('{alt} 크게 보기');
  });
});

describe('labelsMap', () => {
  it('keeps the same keys in both locales', () => {
    expect(Object.keys(labelsMap.en).sort()).toEqual(Object.keys(labelsMap.ko).sort());
  });

  it('keeps screen-reader names free of decorative arrow glyphs', () => {
    expect(labelsMap.ko.goBack).not.toMatch(/[←→]/);
    expect(labelsMap.en.goBack).not.toMatch(/[←→]/);
  });
});
