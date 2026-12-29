// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { defineManifest, generateServiceWorker, registerServiceWorker } from '../src/index.js';

const manifest = {
  name: 'Tarsier.js',
  shortName: 'Tarsier',
  startUrl: '/',
  display: 'standalone',
  icons: [],
} as const;

describe('pwa', () => {
  it.todo('defineManifest validates required fields and icon sizes');
  it.todo('generateServiceWorker precaches built assets and versions the cache');
  it.todo('generated service worker applies runtime caching and offline fallbacks');
  it.todo('registerServiceWorker is a no-op during SSR or unsupported browsers');
  it.todo('registerServiceWorker resolves to a disposer that unregisters updates');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => defineManifest(manifest)).toThrowError(/defineManifest\(\) is not implemented/i);
    expect(() => generateServiceWorker()).toThrowError(
      /generateServiceWorker\(\) is not implemented/i,
    );
    expect(() => registerServiceWorker()).toThrowError(
      /registerServiceWorker\(\) is not implemented/i,
    );
  });
});
