// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createRouter, Link, RouterView } from '../src/index.js';

describe('router', () => {
  it.todo('creates a router from a route table');
  it.todo('exposes the current route match');
  it.todo('renders <Link> as an anchor that navigates without a full reload');
  it.todo('renders the matched component through <RouterView>');
  it.todo('disposes history listeners when the router is disposed');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => createRouter({ routes: [] })).toThrowError(/createRouter\(\) is not implemented/i);
    expect(() => Link({ to: '/home' })).toThrowError(/<Link> is not implemented/i);
    expect(() => RouterView()).toThrowError(/<RouterView> is not implemented/i);
  });
});
