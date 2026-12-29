// Typed, validated environment configuration.
//
// This package never reads `process.env` or any other ambient environment
// store. Callers provide raw environment records explicitly via `defineConfig`
// or `getPublic(env)` / `get(env)`.
import type { ConfigDefinition, EnvRecord, RuntimeConfig } from './config-types.js';

const EMPTY_ENV: EnvRecord = Object.freeze({});

interface ConfigDefinitionWithEnv<TConfig extends object> extends ConfigDefinition<TConfig> {
  readonly env?: EnvRecord;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * Defines a typed configuration.
 *
 * The optional second `env` argument (or an `env` property on the definition)
 * supplies the default raw environment record. When omitted, `get()` parses an
 * empty record unless an explicit env is supplied to `get()`/`getPublic()`.
 *
 * `parse()` errors are propagated with their original message so callers can
 * aggregate validation errors with variable names. `getPublic()` returns only
 * parsed keys whose names start with `publicPrefix`; when no prefix is
 * configured it exposes no keys.
 */
export function defineConfig<TConfig extends object>(
  definition: ConfigDefinition<TConfig>,
  env?: EnvRecord,
): RuntimeConfig<TConfig> {
  const publicPrefix = definition.publicPrefix;
  const configuredEnv = env ?? (definition as ConfigDefinitionWithEnv<TConfig>).env ?? EMPTY_ENV;
  let cachedDefault: TConfig | undefined;

  function parse(source: EnvRecord): TConfig {
    let parsed: TConfig;
    try {
      parsed = definition.parse(source);
    } catch (error) {
      if (error instanceof Error) throw error;
      throw new Error(`@jobet1995/config: configuration validation failed: ${String(error)}`);
    }
    if (!isObject(parsed)) {
      throw new Error('@jobet1995/config: parse() must return an object.');
    }
    return parsed;
  }

  function readDefault(): TConfig {
    if (cachedDefault === undefined) {
      cachedDefault = parse(configuredEnv);
    }
    return cachedDefault;
  }

  function publicSubset(config: TConfig): Partial<TConfig> {
    if (publicPrefix === undefined) {
      return {};
    }
    const result: Record<string, unknown> = {};
    const record = config as unknown as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      if (key.startsWith(publicPrefix)) {
        result[key] = record[key];
      }
    }
    return result as Partial<TConfig>;
  }

  const runtimeConfig: RuntimeConfig<TConfig> = {
    get(source?: EnvRecord): TConfig {
      return source === undefined ? readDefault() : parse(source);
    },

    getPublic(source?: EnvRecord): Partial<TConfig> {
      const config = source === undefined ? readDefault() : parse(source);
      return publicSubset(config);
    },
  };

  return runtimeConfig;
}
