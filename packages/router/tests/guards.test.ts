import { describe, expect, it } from 'vitest';
import { runGuards } from '../src/index.js';
import type { NavigationGuard, RouteMatch, RouteRecord } from '../src/index.js';

function makeMatch(path: string, name?: string): RouteMatch {
  const route: RouteRecord = name === undefined ? { path } : { path, name };
  return { route, path, params: {}, query: {} };
}

describe('guards', () => {
  it('allows navigation when every guard returns true or undefined', async () => {
    const to = makeMatch('/about', 'about');
    const results = [true, undefined, true] as const;
    let index = 0;
    const guards: NavigationGuard[] = results.map((result) => () => {
      index += 1;
      return result;
    });

    await expect(runGuards(guards, to, null)).resolves.toBe(true);
    expect(index).toBe(3);
  });

  it('cancels navigation when a guard returns false', async () => {
    const to = makeMatch('/admin', 'admin');
    const called: string[] = [];
    const guards: NavigationGuard[] = [
      () => {
        called.push('first');
        return true;
      },
      () => {
        called.push('second');
        return false;
      },
      () => {
        called.push('third');
        return true;
      },
    ];

    await expect(runGuards(guards, to, null)).resolves.toBe(false);
    expect(called).toEqual(['first', 'second']);
  });

  it('awaits async guards in registration order', async () => {
    const to = makeMatch('/about', 'about');
    const order: string[] = [];
    const guards: NavigationGuard[] = [
      async () => {
        order.push('one-start');
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 0);
        });
        order.push('one-end');
        return true;
      },
      () => {
        order.push('two');
        return true;
      },
      async () => {
        order.push('three');
      },
    ];

    await expect(runGuards(guards, to, null)).resolves.toBe(true);
    expect(order).toEqual(['one-start', 'one-end', 'two', 'three']);
  });

  it('stops awaiting later guards when an async guard cancels', async () => {
    const to = makeMatch('/about', 'about');
    let laterCalled = false;
    const guards: NavigationGuard[] = [
      async () => {
        await Promise.resolve();
        return false;
      },
      () => {
        laterCalled = true;
        return true;
      },
    ];

    await expect(runGuards(guards, to, null)).resolves.toBe(false);
    expect(laterCalled).toBe(false);
  });

  it('passes the target and previous matches to each guard', async () => {
    const from = makeMatch('/', 'home');
    const to = makeMatch('/about', 'about');
    const seen: Array<{ readonly to: RouteMatch; readonly from: RouteMatch | null }> = [];
    const guard: NavigationGuard = (target, previous) => {
      seen.push({ to: target, from: previous });
      return true;
    };

    await expect(runGuards([guard, guard], to, from)).resolves.toBe(true);
    expect(seen).toEqual([
      { to, from },
      { to, from },
    ]);
    expect(seen[0]?.to).toBe(to);
    expect(seen[0]?.from).toBe(from);
  });
});
