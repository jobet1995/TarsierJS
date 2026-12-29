// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { parseFrontmatter } from '../src/index.js';

describe('frontmatter', () => {
  it.todo('parses YAML frontmatter delimited by triple dashes');
  it.todo('returns an empty data object when no frontmatter block is present');
  it.todo('preserves the Markdown body byte-for-byte after the frontmatter block');
  it.todo('reports malformed frontmatter with the source position');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => parseFrontmatter('---\ntitle: Hello\n---\nBody')).toThrowError(
      /parseFrontmatter\(\) is not implemented/i,
    );
  });
});
