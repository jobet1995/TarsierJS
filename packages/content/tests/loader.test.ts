// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { getCollection, loadContent } from '../src/index.js';
import type { LoadedContent } from '../src/index.js';

describe('content loader', () => {
  it.todo('loads every .trm (and .md) Markdown entry in each configured collection directory');
  it.todo('parses frontmatter and body for each entry');
  it.todo('ignores non-Markdown files and builds slugs from file paths');
  it.todo('applies the collection schema and reports invalid entries');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => loadContent({ root: 'content', collections: [] })).toThrowError(
      /loadContent\(\) is not implemented/i,
    );

    const content: LoadedContent = { root: 'content', collections: {} };
    expect(() => getCollection(content, 'posts')).toThrowError(
      /getCollection\(\) is not implemented/i,
    );
  });
});
