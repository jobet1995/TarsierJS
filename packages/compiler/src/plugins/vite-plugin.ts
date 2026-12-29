// Vite plugin placeholder for Tarsier.js JSX compilation.
// TODO(Phase 2): implement the transform hook using the compiler pipeline in
// this package and expose it to Vite examples.
import type { Plugin } from 'vite';

/** Options for the Tarsier.js Vite plugin. */
export interface TarsierPluginOptions {
  /** JSX import source. Defaults to "@tarsier/core". */
  readonly jsxImportSource?: string;
  /** Emit development runtime calls (`jsxDEV`). */
  readonly development?: boolean;
}

/**
 * Creates the Tarsier.js Vite plugin.
 *
 * @throws Error until the Phase 2 compiler is implemented. Every example's
 * `vite.config.ts` calls this function, so Vite stops with this message.
 */
export function tarsierCompilerPlugin(options?: TarsierPluginOptions): Plugin {
  void options;
  throw new Error('@tarsier/compiler: the Vite plugin is not implemented yet.');
}

export default tarsierCompilerPlugin;
