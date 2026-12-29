// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { defineConfig } from '../src/index.js';

describe('defineConfig', () => {
  it.todo('parses and validates raw environment records into typed configuration');
  it.todo('reports aggregated validation errors with variable names');
  it.todo('exposes only keys with the configured public prefix via getPublic');
  it.todo('never reads process.env directly or leaks private keys to browser bundles');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() =>
      defineConfig({
        publicPrefix: 'PUBLIC_',
        parse: (env) => ({ nodeEnv: env['NODE_ENV'] ?? 'development' }),
      }),
    ).toThrowError(/defineConfig\(\) is not implemented/i);
  });
});
