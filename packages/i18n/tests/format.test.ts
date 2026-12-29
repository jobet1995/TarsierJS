// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { formatMessage } from '../src/index.js';

describe('formatMessage', () => {
  it.todo('replaces named {placeholder} tokens with parameter values');
  it.todo('handles missing parameters with a documented fallback');
  it.todo('supports plural and select formatting once the message syntax is defined');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => formatMessage('Hello, {name}!', { name: 'Tarsier' })).toThrowError(
      /formatMessage\(\) is not implemented/i,
    );
  });
});
