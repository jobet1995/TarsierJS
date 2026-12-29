import { describe, expect, it } from 'vitest';
import { defineRoutes, matchRoute } from '../src/index.js';

describe('route matching', () => {
  it('matches static paths', () => {
    const routes = defineRoutes([
      { path: '/', name: 'home' },
      { path: '/about', name: 'about' },
    ]);

    const home = matchRoute(routes, '/');
    expect(home?.route.name).toBe('home');
    expect(home?.path).toBe('/');
    expect(home?.params).toEqual({});
    expect(home?.query).toEqual({});

    const about = matchRoute(routes, '/about?tab=team&sort=asc');
    expect(about?.route.name).toBe('about');
    expect(about?.path).toBe('/about');
    expect(about?.query).toEqual({ tab: 'team', sort: 'asc' });

    expect(matchRoute(routes, '/about/')?.route.name).toBe('about');
  });

  it('extracts named parameters from dynamic segments', () => {
    const routes = defineRoutes([
      { path: '/users/:id', name: 'user' },
      { path: '/teams/:teamId/members/:memberId', name: 'member' },
    ]);

    const user = matchRoute(routes, '/users/42');
    expect(user?.route.name).toBe('user');
    expect(user?.path).toBe('/users/42');
    expect(user?.params).toEqual({ id: '42' });

    const encoded = matchRoute(routes, '/users/Ada%20Lovelace');
    expect(encoded?.params).toEqual({ id: 'Ada Lovelace' });

    const member = matchRoute(routes, '/teams/core/members/7?active=1');
    expect(member?.params).toEqual({ teamId: 'core', memberId: '7' });
    expect(member?.query).toEqual({ active: '1' });

    const structured = matchRoute(routes, { path: '/users/9', query: { tab: 'posts' } });
    expect(structured?.params).toEqual({ id: '9' });
    expect(structured?.query).toEqual({ tab: 'posts' });
  });

  it('matches nested child routes relative to their parent', () => {
    const routes = defineRoutes([
      { path: '/', name: 'home' },
      {
        path: '/users',
        name: 'users',
        children: [
          { path: ':id', name: 'user' },
          { path: ':id/settings', name: 'user-settings' },
        ],
      },
      {
        path: '/blog',
        name: 'blog',
        children: [{ path: 'posts/:slug', name: 'post' }],
      },
    ]);

    const user = matchRoute(routes, '/users/42');
    expect(user?.route.name).toBe('user');
    expect(user?.path).toBe('/users/42');
    expect(user?.params).toEqual({ id: '42' });

    const settings = matchRoute(routes, '/users/42/settings');
    expect(settings?.route.name).toBe('user-settings');
    expect(settings?.params).toEqual({ id: '42' });

    const post = matchRoute(routes, '/blog/posts/hello-world');
    expect(post?.route.name).toBe('post');
    expect(post?.params).toEqual({ slug: 'hello-world' });

    expect(matchRoute(routes, '/users')?.route.name).toBe('users');
  });

  it('prefers static segments over dynamic segments regardless of declaration order', () => {
    const routes = defineRoutes([
      { path: '/items/:id', name: 'item' },
      { path: '/items/new', name: 'new-item' },
    ]);

    expect(matchRoute(routes, '/items/new')?.route.name).toBe('new-item');
    expect(matchRoute(routes, '/items/123')?.route.name).toBe('item');
  });

  it('strips the configured base path before matching', () => {
    const routes = defineRoutes([
      { path: '/', name: 'home' },
      { path: '/users/:id', name: 'user' },
    ]);

    const user = matchRoute(routes, '/app/users/42?tab=posts', { base: '/app' });
    expect(user?.route.name).toBe('user');
    expect(user?.path).toBe('/users/42');
    expect(user?.params).toEqual({ id: '42' });

    expect(matchRoute(routes, '/app', { base: '/app' })?.route.name).toBe('home');
    expect(matchRoute(routes, '/app/', { base: '/app' })?.route.name).toBe('home');
    expect(matchRoute(routes, '/users/42', { base: '/app' })).toBeNull();
  });

  it('returns null when no route matches', () => {
    const routes = defineRoutes([
      { path: '/', name: 'home' },
      { path: '/about', name: 'about' },
    ]);

    expect(matchRoute(routes, '/missing')).toBeNull();
    expect(matchRoute(routes, '/about/extra')).toBeNull();
  });

  it('resolves redirects', () => {
    const routes = defineRoutes([
      { path: '/', redirect: '/home' },
      { path: '/home', name: 'home' },
      { path: '/old/:id', redirect: '/users/:id' },
      { path: '/users/:id', name: 'user' },
      { path: '/loop-a', redirect: '/loop-b' },
      { path: '/loop-b', redirect: '/loop-a' },
    ]);

    const home = matchRoute(routes, '/');
    expect(home?.route.name).toBe('home');
    expect(home?.path).toBe('/home');

    const user = matchRoute(routes, '/old/42?tab=posts');
    expect(user?.route.name).toBe('user');
    expect(user?.path).toBe('/users/42');
    expect(user?.params).toEqual({ id: '42' });
    expect(user?.query).toEqual({ tab: 'posts' });

    expect(() => matchRoute(routes, '/loop-a')).toThrowError(/redirect loop/i);
  });

  it('validates route records and preserves the table identity', () => {
    const routes = [{ path: '/', name: 'home' }];
    expect(defineRoutes(routes)).toBe(routes);
    expect(() => defineRoutes([{ path: '' }])).toThrowError(/path/i);
    expect(() =>
      defineRoutes([{ path: '/x', children: [{ path: '/y', component: 1 as never }] }]),
    ).toThrowError(/component/i);
  });
});
