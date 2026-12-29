// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createHead, renderHead } from '../src/index.js';

describe('head management', () => {
  it.todo('adds and replaces entries matched by key');
  it.todo('removes entries by key and clears all entries');
  it.todo('applies defaultTitle and titleTemplate when resolving the title');
  it.todo('deduplicates entries and resolves them in deterministic order');
  it.todo('renders escaped HTML tags for server-side rendering');
  it.todo('keeps head management free of browser-only DOM APIs');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => createHead()).toThrowError(/createHead\(\) is not implemented/i);
    expect(() => renderHead({ title: null, entries: [] })).toThrowError(
      /renderHead\(\) is not implemented/i,
    );
  });
});
