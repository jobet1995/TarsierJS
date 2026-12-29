// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { escapeHtml, renderToString, serializeState } from '../src/index.js';

describe('renderToString', () => {
  it.todo('renders a component tree to an HTML string');
  it.todo('escapes text and attribute values');
  it.todo('renders static and dynamic children in order');
  it.todo('runs without browser-only DOM APIs');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => renderToString(() => null)).toThrowError(/renderToString\(\) is not implemented/i);
    expect(() => escapeHtml('<script>')).toThrowError(/escapeHtml\(\) is not implemented/i);
    expect(() => serializeState({ count: 1 })).toThrowError(
      /serializeState\(\) is not implemented/i,
    );
  });
});
