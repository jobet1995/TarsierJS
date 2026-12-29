// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { untrack } from '../src/index.js';

describe('dependency tracking', () => {
  it.todo('tracks signals read conditionally during an effect run');
  it.todo('drops dependencies that are no longer read after a re-run');
  it.todo('does not subscribe to signals read inside untrack');
  it.todo('does not track signals read while no observer is active');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => untrack(() => 1)).toThrowError(/untrack\(\) is not implemented/i);
  });
});
