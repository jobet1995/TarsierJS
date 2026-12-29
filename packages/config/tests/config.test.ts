// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { defineConfig } from '../src/index.js';

interface AppConfig {
  PUBLIC_API_URL: string;
  PUBLIC_FEATURE_FLAG: string;
  DATABASE_URL: string;
  SECRET_TOKEN: string;
}

function createConfigDefinition() {
  return {
    publicPrefix: 'PUBLIC_',
    parse: (env: Readonly<Record<string, string | undefined>>): AppConfig => {
      const errors: string[] = [];
      if (env['DATABASE_URL'] === undefined) errors.push('DATABASE_URL is required');
      if (env['PUBLIC_API_URL'] === undefined) errors.push('PUBLIC_API_URL is required');
      if (errors.length > 0) {
        throw new Error(`Invalid environment: ${errors.join('; ')}`);
      }
      return {
        PUBLIC_API_URL: env['PUBLIC_API_URL'] ?? '',
        PUBLIC_FEATURE_FLAG: env['PUBLIC_FEATURE_FLAG'] ?? 'off',
        DATABASE_URL: env['DATABASE_URL'] ?? '',
        SECRET_TOKEN: env['SECRET_TOKEN'] ?? '',
      };
    },
  };
}

describe('defineConfig', () => {
  it('parses and validates raw environment records into typed configuration', () => {
    const config = defineConfig(createConfigDefinition());
    const env = {
      PUBLIC_API_URL: 'https://api.example.com',
      PUBLIC_FEATURE_FLAG: 'on',
      DATABASE_URL: 'postgres://db',
      SECRET_TOKEN: 'secret',
    };

    expect(config.getPublic(env)).toEqual({
      PUBLIC_API_URL: 'https://api.example.com',
      PUBLIC_FEATURE_FLAG: 'on',
    });
    expect(config.get(env)).toEqual({
      PUBLIC_API_URL: 'https://api.example.com',
      PUBLIC_FEATURE_FLAG: 'on',
      DATABASE_URL: 'postgres://db',
      SECRET_TOKEN: 'secret',
    });

    const configured = defineConfig(createConfigDefinition(), env);
    expect(configured.get()).toEqual(config.get(env));
    expect(configured.getPublic()).toEqual({
      PUBLIC_API_URL: 'https://api.example.com',
      PUBLIC_FEATURE_FLAG: 'on',
    });
  });

  it('uses defaults from parse when no source env is provided and caches results', () => {
    let calls = 0;
    const config = defineConfig({
      parse: (env) => {
        calls += 1;
        return { mode: env['NODE_ENV'] ?? 'development' };
      },
    });

    expect(config.get()).toEqual({ mode: 'development' });
    expect(config.get()).toEqual({ mode: 'development' });
    expect(calls).toBe(1);
  });

  it('reports aggregated validation errors with variable names', () => {
    const config = defineConfig(createConfigDefinition());

    expect(() => config.getPublic({})).toThrowError(
      /DATABASE_URL is required.*PUBLIC_API_URL is required/,
    );
    expect(() => config.get({ PUBLIC_API_URL: 'https://api.example.com' })).toThrowError(
      /DATABASE_URL is required/,
    );
  });

  it('wraps non-Error failures and rejects non-object parse results', () => {
    const throwsString = defineConfig({
      parse: () => {
        throw 'raw failure';
      },
    });
    expect(() => throwsString.get()).toThrowError(/raw failure/);

    const invalidResult = defineConfig({
      parse: () => null as unknown as object,
    });
    expect(() => invalidResult.get()).toThrowError(/must return an object/);
  });

  it('exposes only keys with the configured public prefix via getPublic', () => {
    const config = defineConfig({
      publicPrefix: 'PUBLIC_',
      parse: (env) => ({
        PUBLIC_NAME: env['PUBLIC_NAME'] ?? '',
        PUBLIC_NUMBER: env['PUBLIC_NUMBER'] ?? '',
        PRIVATE_KEY: env['PRIVATE_KEY'] ?? '',
        DATABASE_URL: env['DATABASE_URL'] ?? '',
      }),
    });

    expect(
      config.getPublic({
        PUBLIC_NAME: 'tarsier',
        PUBLIC_NUMBER: '42',
        PRIVATE_KEY: 'do-not-leak',
        DATABASE_URL: 'postgres://secret',
      }),
    ).toEqual({ PUBLIC_NAME: 'tarsier', PUBLIC_NUMBER: '42' });

    const noPrefix = defineConfig({
      parse: (env) => ({ PUBLIC_NAME: env['PUBLIC_NAME'] ?? '' }),
    });
    expect(noPrefix.getPublic({ PUBLIC_NAME: 'tarsier' })).toEqual({});
  });

  it('never reads process.env directly or leaks private keys to browser bundles', () => {
    const previousPublic = process.env['PUBLIC_API_URL'];
    const previousDatabase = process.env['DATABASE_URL'];
    const previousSecret = process.env['SECRET_TOKEN'];
    process.env['PUBLIC_API_URL'] = 'https://from-process.example.com';
    process.env['DATABASE_URL'] = 'postgres://from-process';
    process.env['SECRET_TOKEN'] = 'process-secret';

    try {
      const seenEnvs: Array<Readonly<Record<string, string | undefined>>> = [];
      const config = defineConfig({
        publicPrefix: 'PUBLIC_',
        parse: (env) => {
          seenEnvs.push(env);
          return {
            PUBLIC_API_URL: env['PUBLIC_API_URL'] ?? '/api',
            DATABASE_URL: env['DATABASE_URL'] ?? '',
            SECRET_TOKEN: env['SECRET_TOKEN'] ?? '',
          };
        },
      });

      expect(config.get()).toEqual({
        PUBLIC_API_URL: '/api',
        DATABASE_URL: '',
        SECRET_TOKEN: '',
      });
      expect(seenEnvs).toEqual([{}]);

      const publicConfig = config.getPublic({
        PUBLIC_API_URL: 'https://public.example.com',
        DATABASE_URL: 'postgres://private',
        SECRET_TOKEN: 'private',
      });
      expect(publicConfig).toEqual({ PUBLIC_API_URL: 'https://public.example.com' });
      expect(JSON.stringify(publicConfig)).not.toContain('private');
      expect(JSON.stringify(publicConfig)).not.toContain('from-process');
    } finally {
      if (previousPublic === undefined) delete process.env['PUBLIC_API_URL'];
      else process.env['PUBLIC_API_URL'] = previousPublic;
      if (previousDatabase === undefined) delete process.env['DATABASE_URL'];
      else process.env['DATABASE_URL'] = previousDatabase;
      if (previousSecret === undefined) delete process.env['SECRET_TOKEN'];
      else process.env['SECRET_TOKEN'] = previousSecret;
    }
  });
});
