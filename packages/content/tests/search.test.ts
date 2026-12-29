// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildSearchIndex } from '../src/index.js';
import type { LoadedContent } from '../src/index.js';

const content: LoadedContent = { root: 'content', collections: {} };

describe('content search', () => {
  it.todo('builds a deterministic index from titles, headings, tags, and bodies');
  it.todo('indexes only the configured collections and respects includeBody');
  it.todo('ranks title matches above body matches and returns excerpts');
  it.todo('supports serialising and restoring the index for static builds');
  it.todo('returns no results for empty queries');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => buildSearchIndex(content)).toThrowError(
      /buildSearchIndex\(\) is not implemented/i,
    );
    expect(() => buildSearchIndex(content, { collections: ['posts'] })).toThrowError(
      /buildSearchIndex\(\) is not implemented/i,
    );
  });
});
