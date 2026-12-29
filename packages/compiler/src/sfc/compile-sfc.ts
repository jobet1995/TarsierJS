// Single-file component compiler placeholder.
//
// TODO(Phase 2): compile a `.trs` file into a component module and CSS:
//   1. split the optional trailing `@style` section with `parseSfc`
//   2. compile the TypeScript + JSX module with the TypeScript compiler API and
//      the automatic JSX runtime (`jsxImportSource`); its default export is the
//      component
//   3. generate a scope id and rewrite selectors for scoped `@style` sections
//      (`@style global` is emitted unchanged)
//   4. validate that the module has a default export and report clear errors
import type { SfcCompileOptions, SfcCompileResult } from './sfc-types.js';

/**
 * Compiles a `.trs` single-file component into an ESM component module and
 * optional CSS.
 *
 * @throws Error until the Phase 2 compiler is implemented.
 */
export function compileSfc(source: string, options?: SfcCompileOptions): SfcCompileResult {
  void source;
  void options;
  throw new Error('@tarsier/compiler: compileSfc() is not implemented yet.');
}
