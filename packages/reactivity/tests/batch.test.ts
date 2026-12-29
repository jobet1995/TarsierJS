// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { batch } from '../src/index.js';

describe('batch', () => {
  it.todo('defers effect notifications until the callback returns');
  it.todo('flushes each affected observer once, even after several writes');
  it.todo('returns the callback result');
  it.todo('restores normal scheduling after nested batches complete');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => batch(() => 1)).toThrowError(/batch\(\) is not implemented/i);
  });
});
