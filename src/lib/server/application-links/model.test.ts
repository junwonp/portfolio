import { afterEach, describe, expect, it, vi } from 'vitest';

import { generateApplicationSlug } from '@/lib/server/application-links/model';
import {
  APPLICATION_SLUG_LENGTH,
  extractApplicationSlugFromPath,
} from '@/lib/utils/applicationSlug';

const SLUG_ALPHABET = '23456789abcdefghijkmnopqrstuvwxyz';
const UINT32_MAX = 0xffffffff;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('generateApplicationSlug', () => {
  it('generates a 10-character slug from the unambiguous alphabet', () => {
    const slug = generateApplicationSlug();

    expect(APPLICATION_SLUG_LENGTH).toBe(10);
    expect(slug).toHaveLength(APPLICATION_SLUG_LENGTH);
    expect(slug).toMatch(new RegExp(`^[${SLUG_ALPHABET}]+$`));
  });

  it('discards draws above the largest multiple of the alphabet size', () => {
    // The top value of a Uint32 lands in the short final bucket, so mapping it with `%` would bias the alphabet's head.
    const draws = [UINT32_MAX, 1];
    const getRandomValues = vi
      .spyOn(crypto, 'getRandomValues')
      .mockImplementation(<T extends ArrayBufferView | null>(array: T): T => {
        if (array instanceof Uint32Array) {
          array.fill(draws[Math.min(getRandomValues.mock.calls.length - 1, 1)]);
        }
        return array;
      });

    const slug = generateApplicationSlug();

    expect(slug).toBe(SLUG_ALPHABET[1].repeat(APPLICATION_SLUG_LENGTH));
    expect(getRandomValues).toHaveBeenCalledTimes(2);
  });

  it('keeps legacy 4-character slugs readable after the generation length grew', () => {
    expect(extractApplicationSlugFromPath('/r/p48r')).toBe('p48r');
  });
});
