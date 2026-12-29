// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { defineCollection } from '../src/index.js';

describe('collections', () => {
  it.todo('defines a typed collection mapped to a content directory');
  it.todo('applies the collection schema to parsed frontmatter');
  it.todo('reports a clear error when frontmatter fails validation');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => defineCollection({ name: 'posts', directory: 'posts' })).toThrowError(
      /defineCollection\(\) is not implemented/i,
    );
  });
});
