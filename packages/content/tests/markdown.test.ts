// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { compileMarkdown } from '../src/index.js';

describe('markdown', () => {
  it.todo('compiles GitHub Flavoured Markdown into HTML');
  it.todo('extracts headings with stable anchor slugs');
  it.todo('escapes raw HTML unless allowHtml is enabled');
  it.todo('supports MDX or component-aware Markdown once compiler integration is defined');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => compileMarkdown('# Hello')).toThrowError(
      /compileMarkdown\(\) is not implemented/i,
    );
  });
});
