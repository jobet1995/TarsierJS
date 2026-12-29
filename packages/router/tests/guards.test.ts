// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { runGuards } from '../src/index.js';
import type { RouteMatch, RouteRecord } from '../src/index.js';

describe('guards', () => {
  it.todo('allows navigation when every guard returns true or undefined');
  it.todo('cancels navigation when a guard returns false');
  it.todo('awaits async guards in registration order');
  it.todo('passes the target and previous matches to each guard');

  it('fails loudly while the placeholder implementation is in place', () => {
    const route: RouteRecord = { path: '/', name: 'home' };
    const match: RouteMatch = { route, path: '/', params: {}, query: {} };

    expect(() => runGuards([], match, null)).toThrowError(/navigation guards are not implemented/i);
  });
});
