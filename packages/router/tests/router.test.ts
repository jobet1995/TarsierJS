import { jsx } from '@tarsierjs/core/jsx-runtime';
import type { AnyComponent, ComponentReturn } from '@tarsierjs/core';
import { createEffect } from '@tarsierjs/reactivity';
import { mount } from '@tarsierjs/runtime-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { Link, RouterView, createRouter, defineRoutes } from '../src/index.js';
import type { HistoryAdapter, RouteRecord } from '../src/index.js';

interface FakeHistory extends HistoryAdapter {
  readonly pushed: string[];
  readonly replaced: string[];
  emit(location: string): void;
  listenerCount(): number;
}

function createFakeHistory(initial = '/'): FakeHistory {
  let location = initial;
  const listeners = new Set<(location: string) => void>();
  const pushed: string[] = [];
  const replaced: string[] = [];

  return {
    get location(): string {
      return location;
    },
    pushed,
    replaced,
    push(to: string): void {
      pushed.push(to);
      location = to;
      for (const listener of [...listeners]) listener(to);
    },
    replace(to: string): void {
      replaced.push(to);
      location = to;
      for (const listener of [...listeners]) listener(to);
    },
    back(): void {
      // Not needed by these tests.
    },
    listen(listener: (location: string) => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    emit(next: string): void {
      location = next;
      for (const listener of [...listeners]) listener(next);
    },
    listenerCount(): number {
      return listeners.size;
    },
  };
}

const routes = defineRoutes([
  { path: '/', name: 'home' },
  { path: '/about', name: 'about' },
  { path: '/slow', name: 'slow' },
  { path: '/users/:id', name: 'user' },
]);

describe('router', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('creates a router from a route table', () => {
    const history = createFakeHistory('/');
    const router = createRouter({ routes, history });

    expect(router.current()?.route.name).toBe('home');
    expect(history.listenerCount()).toBe(1);

    router.dispose();
    expect(history.listenerCount()).toBe(0);
  });

  it('exposes the current route match reactively', async () => {
    const history = createFakeHistory('/');
    const router = createRouter({ routes, history });
    const seen: Array<string | null> = [];

    createEffect(() => {
      seen.push(router.current()?.path ?? null);
    });

    await router.navigate('/about?tab=team');
    expect(router.current()?.route.name).toBe('about');
    expect(router.current()?.path).toBe('/about');
    expect(router.current()?.query).toEqual({ tab: 'team' });
    expect(seen).toEqual(['/', '/about']);

    await router.navigate({ path: '/users/42', query: { q: 'ada' } });
    expect(router.current()?.params).toEqual({ id: '42' });
    expect(router.current()?.query).toEqual({ q: 'ada' });
    expect(history.pushed).toEqual(['/about?tab=team', '/users/42?q=ada']);
    expect(seen).toEqual(['/', '/about', '/users/42']);
    router.dispose();
  });

  it('runs guards before navigation and cancels when a guard returns false', async () => {
    const history = createFakeHistory('/');
    let allow = false;
    const seen: Array<{ readonly to: string; readonly from: string | null }> = [];
    const router = createRouter({
      routes,
      history,
      guards: [
        (to, from) => {
          seen.push({ to: to.path, from: from?.path ?? null });
          return allow;
        },
      ],
    });

    await router.navigate('/about');
    expect(router.current()?.route.name).toBe('home');
    expect(history.pushed).toEqual([]);
    expect(seen).toEqual([{ to: '/about', from: '/' }]);

    allow = true;
    await router.navigate('/about');
    expect(router.current()?.route.name).toBe('about');
    expect(history.pushed).toEqual(['/about']);
    expect(seen).toEqual([
      { to: '/about', from: '/' },
      { to: '/about', from: '/' },
    ]);

    await router.navigate('/users/7');
    expect(router.current()?.route.name).toBe('user');
    expect(seen[2]).toEqual({ to: '/users/7', from: '/about' });
    router.dispose();
  });

  it('awaits async guards and keeps the latest navigation when navigations overlap', async () => {
    const history = createFakeHistory('/');
    let releaseSlow: ((value: boolean) => void) | undefined;
    const router = createRouter({
      routes,
      history,
      guards: [
        (to) => {
          if (to.path === '/slow') {
            return new Promise<boolean>((resolve) => {
              releaseSlow = resolve;
            });
          }
          return true;
        },
      ],
    });

    const slow = router.navigate('/slow');
    await router.navigate('/about');
    expect(router.current()?.route.name).toBe('about');

    releaseSlow?.(true);
    await slow;

    expect(router.current()?.route.name).toBe('about');
    expect(history.pushed).toEqual(['/about']);
    router.dispose();
  });

  it('updates the current match from external history changes and stops after dispose', () => {
    const history = createFakeHistory('/');
    const router = createRouter({ routes, history });

    history.emit('/about');
    expect(router.current()?.route.name).toBe('about');

    router.dispose();
    expect(history.listenerCount()).toBe(0);
    router.dispose();
    expect(history.listenerCount()).toBe(0);

    history.emit('/users/9');
    expect(router.current()?.route.name).toBe('about');
  });

  it('works with the default browser history adapter', async () => {
    const router = createRouter({ routes });
    expect(router.current()?.route.name).toBe('home');

    await router.navigate('/about');
    expect(window.location.pathname).toBe('/about');
    expect(router.current()?.route.name).toBe('about');

    router.dispose();
  });

  it('renders <Link> as an anchor that navigates without a full reload', () => {
    const history = createFakeHistory('/');
    const router = createRouter({ routes, history });
    const App = (): ComponentReturn =>
      jsx(Link, { to: '/about', class: 'nav-link', children: 'About' });

    const container = document.createElement('div');
    const handle = mount(App, container);
    const anchor = container.querySelector('a');

    expect(anchor).not.toBeNull();
    expect(anchor?.getAttribute('href')).toBe('/about');
    expect(anchor?.className).toBe('nav-link');
    expect(anchor?.textContent).toBe('About');

    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    anchor?.dispatchEvent(clickEvent);
    expect(clickEvent.defaultPrevented).toBe(true);
    expect(router.current()?.route.name).toBe('about');
    expect(history.pushed).toEqual(['/about']);

    const modified = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      ctrlKey: true,
      button: 0,
    });
    anchor?.dispatchEvent(modified);
    expect(modified.defaultPrevented).toBe(false);
    expect(history.pushed).toEqual(['/about']);

    const nonPrimary = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      button: 1,
    });
    anchor?.dispatchEvent(nonPrimary);
    expect(nonPrimary.defaultPrevented).toBe(false);
    expect(history.pushed).toEqual(['/about']);

    handle.unmount();
    router.dispose();
  });

  it('supports replace navigation through <Link replace>', () => {
    const history = createFakeHistory('/');
    const router = createRouter({ routes, history });
    const App = (): ComponentReturn =>
      jsx(Link, { to: '/about', replace: true, children: 'About' });

    const container = document.createElement('div');
    const handle = mount(App, container);
    const anchor = container.querySelector('a');

    anchor?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(history.replaced).toEqual(['/about']);
    expect(history.pushed).toEqual([]);
    expect(router.current()?.route.name).toBe('about');

    handle.unmount();
    router.dispose();
  });

  it('renders the matched component through <RouterView>', async () => {
    const Home = (): ComponentReturn => jsx('h1', { children: 'Home' });
    const User = (props: { readonly params?: { readonly id?: string } }): ComponentReturn =>
      jsx('p', { children: `User ${props.params?.id ?? ''}` });
    const viewRoutes: readonly RouteRecord[] = defineRoutes([
      { path: '/', name: 'home', component: Home },
      { path: '/users/:id', name: 'user', component: User as unknown as AnyComponent },
    ]);
    const history = createFakeHistory('/');
    const router = createRouter({ routes: viewRoutes, history });
    const App = (): ComponentReturn =>
      jsx('div', {
        children: [jsx(RouterView, {}), jsx(Link, { to: '/users/42', children: 'Open user' })],
      });

    const container = document.createElement('div');
    const handle = mount(App, container);
    expect(container.querySelector('h1')?.textContent).toBe('Home');

    await router.navigate('/users/42');
    expect(container.querySelector('h1')).toBeNull();
    expect(container.querySelector('p')?.textContent).toBe('User 42');

    await router.navigate('/');
    expect(container.querySelector('h1')?.textContent).toBe('Home');

    handle.unmount();
    router.dispose();
  });
});
