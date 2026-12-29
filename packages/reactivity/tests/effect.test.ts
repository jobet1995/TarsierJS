// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createEffect } from '../src/index.js';

describe('effect', () => {
  it.todo('runs immediately and tracks signals read during execution');
  it.todo('re-runs when a tracked signal changes');
  it.todo('runs cleanup callbacks before each re-run and on disposal');
  it.todo('does not subscribe to signals read inside untrack');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => createEffect(() => undefined)).toThrowError(
      /createEffect\(\) is not implemented/i,
    );
  });
});
