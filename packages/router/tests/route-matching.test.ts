// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { defineRoutes, matchRoute } from '../src/index.js';

describe('route matching', () => {
  it.todo('matches static paths');
  it.todo('extracts named parameters from dynamic segments');
  it.todo('matches nested child routes relative to their parent');
  it.todo('returns null when no route matches');
  it.todo('resolves redirects');

  it('fails loudly while placeholder implementations are in place', () => {
    const routes = [{ path: '/' }];

    expect(() => defineRoutes(routes)).toThrowError(/defineRoutes\(\) is not implemented/i);
    expect(() => matchRoute(routes, '/')).toThrowError(/matchRoute\(\) is not implemented/i);
  });
});
