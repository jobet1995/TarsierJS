// Single-file component parser placeholder.
//
// `.trs` files are TypeScript + JSX modules with one optional trailing
// `@style` section. The marker must start at column 0 on its own line and
// everything after it is CSS. `@style` sections are scoped by default;
// `@style global` opts out.
//
// TODO(Phase 2): split the trailing `@style` section from the module source,
// recording its mode and source offsets. Leave TypeScript/JSX parsing to the
// TypeScript compiler pipeline.
import type { SfcDescriptor } from './sfc-types.js';

/**
 * Splits a `.trs` file into its TypeScript + JSX module and optional
 * trailing `@style` section.
 *
 * @throws Error until the Phase 2 compiler is implemented.
 */
export function parseSfc(source: string, fileName = 'Component.trs'): SfcDescriptor {
  void source;
  void fileName;
  throw new Error('@tarsier/compiler: parseSfc() is not implemented yet.');
}
