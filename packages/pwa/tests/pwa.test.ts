// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineManifest, generateServiceWorker, registerServiceWorker } from '../src/index.js';
import type { WebManifest } from '../src/index.js';

const validManifest: WebManifest = {
  name: '  Tarsier.js  ',
  shortName: ' Tarsier ',
  description: '  Full-stack framework  ',
  startUrl: ' / ',
  display: 'standalone',
  backgroundColor: ' #ffffff ',
  themeColor: ' #101010 ',
  icons: [
    { src: ' /icon-192.png ', sizes: '192x192 512x512', type: ' image/png ', purpose: 'maskable' },
    { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
  ],
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('pwa', () => {
  it('defineManifest validates required fields and icon sizes', () => {
    const normalized = defineManifest(validManifest);
    expect(normalized).toEqual({
      name: 'Tarsier.js',
      shortName: 'Tarsier',
      description: 'Full-stack framework',
      startUrl: '/',
      display: 'standalone',
      backgroundColor: '#ffffff',
      themeColor: '#101010',
      icons: [
        { src: '/icon-192.png', sizes: '192x192 512x512', type: 'image/png', purpose: 'maskable' },
        { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      ],
    });
    expect(normalized).not.toBe(validManifest);
    expect(normalized.icons).not.toBe(validManifest.icons);
    expect(validManifest.name).toBe('  Tarsier.js  ');

    const base = { ...validManifest };
    expect(() => defineManifest({ ...base, name: '   ' })).toThrowError(/name/);
    expect(() => defineManifest({ ...base, shortName: '' })).toThrowError(/shortName/);
    expect(() => defineManifest({ ...base, startUrl: '' })).toThrowError(/startUrl/);
    expect(() =>
      defineManifest({ ...base, display: 'invalid' as WebManifest['display'] }),
    ).toThrowError(/display/);
    expect(() => defineManifest({ ...base, icons: [] })).toThrowError(/icons/);
    expect(() =>
      defineManifest({ ...base, icons: [{ src: '/bad.png', sizes: 'large' }] }),
    ).toThrowError(/sizes/);
    expect(() =>
      defineManifest({ ...base, icons: [{ src: '/bad.png', sizes: '0x0' }] }),
    ).toThrowError(/sizes/);
    expect(() => defineManifest({ ...base, icons: [{ src: '', sizes: '192x192' }] })).toThrowError(
      /src/,
    );
    expect(() =>
      defineManifest({
        ...base,
        icons: [{ src: '/bad.png', sizes: '192x192', purpose: 'wrong' as 'any' }],
      }),
    ).toThrowError(/purpose/);
  });

  it('generateServiceWorker precaches built assets and versions the cache', async () => {
    const options = {
      globPatterns: ['/assets/app.js', '**/*.css'],
      offlineUrl: '/offline.html',
    } as const;
    const first = await generateServiceWorker(options);
    const second = await generateServiceWorker(options);

    expect(first).toBe(second);
    expect(first).toContain('/assets/app.js');
    expect(first).toContain('**/*.css');
    expect(first).toContain('/offline.html');
    expect(first).toContain('PRECACHE_URLS');
    expect(first).toContain('tarsier-precache-');
    expect(first).toContain('CACHE_VERSION');
    expect(first).toMatch(/CACHE_VERSION = "[0-9a-f]{16}"/);
    expect(first).toContain('addEventListener("install"');
    expect(first).toContain('addEventListener("activate"');
    expect(first).toContain('skipWaiting');
    expect(first).toContain('clients.claim');
    expect(first).toContain('caches.delete');
    expect(() => new Function(first)).not.toThrow();

    const different = await generateServiceWorker({
      globPatterns: ['/assets/app.js'],
      offlineUrl: '/offline.html',
    });
    const versionOf = (source: string): string =>
      /CACHE_VERSION = "([0-9a-f]+)"/.exec(source)?.[1] ?? '';
    expect(versionOf(different)).not.toBe(versionOf(first));
    expect(different).not.toBe(first);
  });

  it('generated service worker applies runtime caching and offline fallbacks', async () => {
    const source = await generateServiceWorker({
      offlineUrl: '/offline',
      navigateFallback: '/app.html',
      runtimeCaching: [
        { pattern: '/api/', strategy: 'network-first', maxAgeSeconds: 300 },
        { pattern: '/images/', strategy: 'cache-first', maxAgeSeconds: 86400 },
        { pattern: '/api/feed', strategy: 'stale-while-revalidate' },
      ],
    });

    expect(source).toContain('OFFLINE_URL = "/offline"');
    expect(source).toContain('NAVIGATE_FALLBACK = "/app.html"');
    expect(source).toContain('"network-first"');
    expect(source).toContain('"cache-first"');
    expect(source).toContain('"stale-while-revalidate"');
    expect(source).toContain('"maxAgeSeconds": 300');
    expect(source).toContain('addEventListener("fetch"');
    expect(source).toContain('event.respondWith');
    expect(source).toContain('handleNavigate');
    expect(source).toContain('cacheFirst');
    expect(source).toContain('networkFirst');
    expect(source).toContain('staleWhileRevalidate');
    expect(source).toContain('PRECACHE_URLS');
    expect(source).toContain('/offline');
    expect(source).toContain('/app.html');
    expect(() => new Function(source)).not.toThrow();

    await expect(
      generateServiceWorker({
        runtimeCaching: [{ pattern: '/api/', strategy: 'unknown' as 'cache-first' }],
      }),
    ).rejects.toThrowError(/strategy/);
  });

  it('registerServiceWorker is a no-op during SSR or unsupported browsers', async () => {
    vi.stubGlobal('navigator', undefined);
    const ssrDispose = await registerServiceWorker();
    expect(typeof ssrDispose).toBe('function');
    expect(() => ssrDispose()).not.toThrow();

    vi.stubGlobal('navigator', {});
    const unsupportedDispose = await registerServiceWorker({ scriptUrl: '/sw.js' });
    expect(typeof unsupportedDispose).toBe('function');
    expect(() => unsupportedDispose()).not.toThrow();

    vi.stubGlobal('navigator', { serviceWorker: { register: null } });
    const missingRegisterDispose = await registerServiceWorker();
    expect(typeof missingRegisterDispose).toBe('function');
    expect(() => missingRegisterDispose()).not.toThrow();
  });

  it('registerServiceWorker resolves to a disposer that unregisters updates', async () => {
    const unregister = vi.fn(async () => true);
    const addEventListener = vi.fn();
    const removeEventListener = vi.fn();
    const registration = {
      installing: null,
      unregister,
      addEventListener,
      removeEventListener,
    };
    const register = vi.fn(async () => registration);
    const container = { register, controller: null };
    vi.stubGlobal('navigator', { serviceWorker: container });

    const dispose = await registerServiceWorker({
      scriptUrl: '/custom-sw.js',
      scope: '/app/',
    });

    expect(register).toHaveBeenCalledTimes(1);
    expect(register).toHaveBeenCalledWith('/custom-sw.js', { scope: '/app/' });
    expect(addEventListener).toHaveBeenCalledWith('updatefound', expect.any(Function));
    expect(typeof dispose).toBe('function');

    dispose();
    expect(removeEventListener).toHaveBeenCalledWith('updatefound', expect.any(Function));
    expect(unregister).toHaveBeenCalledTimes(1);
    dispose();
    expect(unregister).toHaveBeenCalledTimes(1);
  });

  it('registerServiceWorker uses default script URL and scope and reports failures', async () => {
    const registration = {
      installing: null,
      unregister: vi.fn(async () => true),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    const register = vi.fn(async () => registration);
    vi.stubGlobal('navigator', { serviceWorker: { register, controller: null } });

    const dispose = await registerServiceWorker();
    expect(register).toHaveBeenCalledWith('/sw.js', { scope: '/' });
    dispose();

    const failing = vi.fn(async () => {
      throw new Error('blocked');
    });
    vi.stubGlobal('navigator', { serviceWorker: { register: failing, controller: null } });
    await expect(registerServiceWorker()).rejects.toThrowError(/blocked/);
  });
});
