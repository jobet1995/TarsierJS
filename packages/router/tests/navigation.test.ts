import { beforeEach, describe, expect, it } from 'vitest';
import {
  createHistoryAdapter,
  navigate,
  parsePath,
  parseQuery,
  stringifyQuery,
} from '../src/index.js';
import type { Router, RouteLocation } from '../src/index.js';

describe('navigation', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('pushes and replaces history entries', () => {
    const adapter = createHistoryAdapter();
    expect(adapter.location).toBe('/');

    adapter.push('/first?x=1');
    expect(adapter.location).toBe('/first?x=1');
    expect(window.location.pathname).toBe('/first');
    expect(window.location.search).toBe('?x=1');

    adapter.replace('/second#top');
    expect(adapter.location).toBe('/second#top');
    expect(window.location.pathname).toBe('/second');
    expect(window.location.hash).toBe('#top');
  });

  it('prepends the configured base path to every location', () => {
    const adapter = createHistoryAdapter({ base: '/app' });
    adapter.push('/about');
    expect(adapter.location).toBe('/app/about');
    expect(window.location.pathname).toBe('/app/about');

    adapter.replace('/contact?tab=team');
    expect(adapter.location).toBe('/app/contact?tab=team');
    expect(window.location.pathname).toBe('/app/contact');
    expect(window.location.search).toBe('?tab=team');
  });

  it('notifies listeners when the location changes', () => {
    const adapter = createHistoryAdapter();
    const seen: string[] = [];
    const unlisten = adapter.listen((location) => {
      seen.push(location);
    });

    adapter.push('/a');
    adapter.replace('/b');
    unlisten();
    adapter.push('/c');

    expect(seen).toEqual(['/a', '/b']);
  });

  it('notifies listeners on popstate after external location changes', () => {
    const adapter = createHistoryAdapter();
    const seen: string[] = [];
    const unlisten = adapter.listen((location) => {
      seen.push(location);
    });

    window.history.replaceState(null, '', '/popped?x=1');
    window.dispatchEvent(new PopStateEvent('popstate'));

    expect(seen).toEqual(['/popped?x=1']);
    unlisten();
  });

  it('parses pathname, search, and hash from a path', () => {
    expect(parsePath('/about?x=1#top')).toEqual({
      pathname: '/about',
      search: '?x=1',
      hash: '#top',
    });
    expect(parsePath('/plain')).toEqual({ pathname: '/plain', search: '', hash: '' });
    expect(parsePath('/hash-first#top?not-query')).toEqual({
      pathname: '/hash-first',
      search: '',
      hash: '#top?not-query',
    });
    expect(parsePath('?only=1')).toEqual({ pathname: '', search: '?only=1', hash: '' });
  });

  it('parses and serialises query parameters with encoding', () => {
    expect(parseQuery('?name=Ada+Lovelace&city=New%20York&tag=a%26b')).toEqual({
      name: 'Ada Lovelace',
      city: 'New York',
      tag: 'a&b',
    });
    expect(parseQuery('')).toEqual({});
    expect(parseQuery('flag')).toEqual({ flag: '' });

    const query = { name: 'Ada Lovelace', tag: 'a&b', empty: '' };
    expect(stringifyQuery(query)).toBe('name=Ada%20Lovelace&tag=a%26b&empty=');
    expect(parseQuery(stringifyQuery(query))).toEqual(query);
    expect(stringifyQuery({})).toBe('');
  });

  it('delegates programmatic navigation to the router instance', async () => {
    const calls: RouteLocation[] = [];
    const router: Router = {
      current: () => null,
      navigate: (to) => {
        calls.push(to);
        return Promise.resolve();
      },
      dispose: () => undefined,
    };

    await navigate(router, '/about');
    await navigate(router, { path: '/users', query: { page: '2' } });
    expect(calls).toEqual(['/about', { path: '/users', query: { page: '2' } }]);
  });
});
