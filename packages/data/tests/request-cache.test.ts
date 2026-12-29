// @vitest-environment node

import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequestCache } from '../src/index.js';

afterEach(() => {
  vi.useRealTimers();
});

describe('request cache', () => {
  it('stores and retrieves values by key', () => {
    const cache = createRequestCache();
    expect(cache.get('missing')).toBeUndefined();

    cache.set('user', { id: 'u1' });
    expect(cache.get<{ id: string }>('user')).toEqual({ id: 'u1' });

    cache.set('count', 2);
    expect(cache.get<number>('count')).toBe(2);

    cache.delete('user');
    expect(cache.get('user')).toBeUndefined();
    expect(() => cache.delete('never-existed')).not.toThrow();
  });

  it('expires entries after the configured time-to-live', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));

    const cache = createRequestCache({ ttlMs: 1000 });
    cache.set('key', 'value');

    vi.advanceTimersByTime(999);
    expect(cache.get('key')).toBe('value');

    vi.advanceTimersByTime(1);
    expect(cache.get('key')).toBeUndefined();

    const permanent = createRequestCache();
    permanent.set('key', 'forever');
    vi.advanceTimersByTime(1_000_000);
    expect(permanent.get('key')).toBe('forever');
    expect(() => createRequestCache({ ttlMs: -1 })).toThrowError(/ttlMs/i);
  });

  it('deduplicates concurrent requests for the same key', async () => {
    const cache = createRequestCache();
    let resolveFirst: (value: string) => void = () => {};
    const loader = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          resolveFirst = resolve;
        }),
    );

    const first = cache.request('shared', loader);
    const second = cache.request('shared', loader);
    expect(second).toBe(first);

    await Promise.resolve();
    expect(loader).toHaveBeenCalledTimes(1);

    resolveFirst('result');
    await expect(first).resolves.toBe('result');
    await expect(second).resolves.toBe('result');
    await expect(cache.request('shared', loader)).resolves.toBe('result');
    expect(loader).toHaveBeenCalledTimes(1);

    const failingLoader = vi.fn(async () => {
      throw new Error('boom');
    });
    await expect(cache.request('failure', failingLoader)).rejects.toThrowError('boom');
    await expect(cache.request('failure', async () => 'recovered')).resolves.toBe('recovered');
  });

  it('clears all entries', () => {
    const cache = createRequestCache({ ttlMs: 5000 });
    cache.set('a', 1);
    cache.set('b', 2);

    cache.delete('a');
    expect(cache.get('a')).toBeUndefined();
    expect(cache.get('b')).toBe(2);

    cache.set('a', 3);
    cache.clear();
    expect(cache.get('a')).toBeUndefined();
    expect(cache.get('b')).toBeUndefined();
  });
});
