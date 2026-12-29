// Public types for typed environment configuration.

/** Raw environment variables (for example `process.env`). */
export type EnvRecord = Readonly<Record<string, string | undefined>>;

/** Definition of a typed configuration. */
export interface ConfigDefinition<TConfig extends object> {
  /** Prefix for keys that may be exposed to browser bundles (for example `"PUBLIC_"`). */
  readonly publicPrefix?: string;
  /** Validates raw environment variables and returns typed configuration. */
  readonly parse: (env: EnvRecord) => TConfig;
}

/** Typed configuration handle. */
export interface RuntimeConfig<TConfig extends object> {
  /** Returns the validated configuration for `env` (or the configured env). */
  get(env?: EnvRecord): TConfig;
  /** Returns only keys whose names start with the public prefix. */
  getPublic(env?: EnvRecord): Partial<TConfig>;
}
