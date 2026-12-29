// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

interface ExportTarget {
  types?: string;
  import?: string;
  default?: string;
  require?: string;
  [condition: string]: unknown;
}

interface PackageManifest {
  name?: string;
  private?: boolean;
  type?: string;
  exports?: Record<string, string | ExportTarget>;
  files?: string[];
  bin?: string | Record<string, string>;
  dependencies?: Record<string, string>;
  publishConfig?: { access?: string };
}

const packagesRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'packages');
const manifests = readdirSync(packagesRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()
  .map((directory) => ({
    directory,
    manifest: JSON.parse(
      readFileSync(join(packagesRoot, directory, 'package.json'), 'utf8'),
    ) as PackageManifest,
  }));

describe('package manifests (installer compatibility)', () => {
  it('covers all twenty-five workspace packages', () => {
    expect(manifests).toHaveLength(25);
  });

  it('publishes every package as an ESM npm package for npm, pnpm, Yarn, Bun, and Deno', () => {
    for (const { directory, manifest } of manifests) {
      const label = manifest.name ?? directory;

      expect(manifest.name, label).toBe(`@tarsierjs/${directory}`);
      expect(manifest.private, label).not.toBe(true);
      expect(manifest.type, label).toBe('module');
      expect(manifest.publishConfig?.access, label).toBe('public');
      expect(manifest.files, label).toContain('dist');

      const entries = Object.entries(manifest.exports ?? {});
      expect(entries.length, label).toBeGreaterThanOrEqual(2);
      let hasCodeEntrypoint = false;

      for (const [subpath, target] of entries) {
        if (subpath === './package.json') {
          expect(target, label).toBe('./package.json');
          continue;
        }

        expect(typeof target, `${label} ${subpath}`).toBe('object');
        if (typeof target !== 'object') continue;

        hasCodeEntrypoint = true;
        // Deno and other non-Node resolvers rely on conditional exports, with
        // `types` first and an ESM `import` + `default` target.
        expect(Object.keys(target)[0], `${label} ${subpath}`).toBe('types');
        expect(target.types, `${label} ${subpath}`).toMatch(/^\.\/dist\/.+\.d\.ts$/);
        expect(target.import, `${label} ${subpath}`).toMatch(/^\.\/dist\/.+\.js$/);
        expect(target.default, `${label} ${subpath}`).toBe(target.import);
        expect(target.require, `${label} ${subpath}`).toBeUndefined();
      }

      expect(hasCodeEntrypoint, label).toBe(true);
    }
  });

  it('uses portable dependency ranges instead of package-manager-specific protocols', () => {
    const unsupportedProtocol = /^(?:workspace|file|link|catalog):/;

    for (const { directory, manifest } of manifests) {
      for (const [dependency, range] of Object.entries(manifest.dependencies ?? {})) {
        expect(range, `${directory} -> ${dependency}`).not.toMatch(unsupportedProtocol);
      }
    }
  });

  it('exposes the CLI as a standard package bin entry', () => {
    const cli = manifests.find(({ directory }) => directory === 'cli')?.manifest;
    expect(cli?.bin).toEqual({ tarsier: './dist/cli.js' });
  });
});
