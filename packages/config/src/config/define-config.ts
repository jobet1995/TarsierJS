// Typed configuration placeholder.
// TODO(Phase 5): validate environment variables with clear aggregated errors,
// expose only public-prefixed keys to browser bundles, and integrate build-time
// injection with @tarsier/compiler's Vite plugin. Never read `process.env`
// directly in this package's public API.
import type { ConfigDefinition, RuntimeConfig } from './config-types.js';

/**
 * Defines a typed configuration.
 *
 * @throws Error until the Phase 5 config layer is implemented.
 */
export function defineConfig<TConfig extends object>(
  definition: ConfigDefinition<TConfig>,
): RuntimeConfig<TConfig> {
  void definition;
  throw new Error('@tarsier/config: defineConfig() is not implemented yet.');
}
