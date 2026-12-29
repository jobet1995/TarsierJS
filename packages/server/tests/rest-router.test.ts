// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRestRouter } from '../src/index.js';

describe('REST router', () => {
  it.todo('matches static routes by method and path');
  it.todo('extracts named parameters from dynamic segments');
  it.todo('returns null when no route matches');
  it.todo('passes query, headers, and body through the normalized request');
  it.todo('does not match a route registered for a different HTTP method');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => createRestRouter([])).toThrowError(/createRestRouter\(\) is not implemented/i);
  });
});
