// Web App Manifest helper placeholder.
// TODO(Phase 6): validate manifest fields and icon requirements, then emit a
// typed Web App Manifest asset during the build.
import type { WebManifest } from './manifest-types.js';

/**
 * Defines a Web App Manifest.
 *
 * @throws Error until the Phase 6 PWA layer is implemented.
 */
export function defineManifest(manifest: WebManifest): WebManifest {
  void manifest;
  throw new Error('@tarsier/pwa: defineManifest() is not implemented yet.');
}
