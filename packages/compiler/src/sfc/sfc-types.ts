// Public types for Tarsier single-file components (`.trs` files).
//
// Tarsier components are code-first and deliberately simpler than Vue SFCs.
// A `.trs` file is a TypeScript + JSX module whose default export is the
// component, optionally followed by one trailing `@style` section holding CSS.
// Styles are scoped to the component by default; `@style global` opts out.
//
//   import { createSignal } from '@jobet1995/reactivity';
//
//   export default function Counter() {
//     const [count, setCount] = createSignal(0);
//     return <button onClick={() => setCount((value) => value + 1)}>{count()}</button>;
//   }
//
//   @style
//   .counter { font-weight: 600; }

/** Character offsets of a section inside a `.trs` source file. */
export interface SfcSourceLocation {
  readonly start: number;
  readonly end: number;
}

/** Whether styles apply only to this component or to the whole document. */
export type SfcStyleMode = 'scoped' | 'global';

/** The optional trailing `@style` section of a `.trs` file. */
export interface SfcStyleBlock {
  /** Raw CSS after the `@style` marker line. */
  readonly content: string;
  /** `scoped` by default; `global` when declared as `@style global`. */
  readonly mode: SfcStyleMode;
  /** Offsets of the CSS content within the original source text. */
  readonly loc: SfcSourceLocation;
}

/** Parsed representation of a `.trs` single-file component. */
export interface SfcDescriptor {
  readonly fileName: string;
  /** TypeScript + JSX module source, with the `@style` section removed. */
  readonly code: string;
  /** The trailing `@style` section, or `null` when the file has none. */
  readonly style: SfcStyleBlock | null;
}

/** Options for compiling a `.trs` single-file component. */
export interface SfcCompileOptions {
  /** Source file name used in diagnostics and source maps. */
  readonly fileName?: string;
  /** Emit development-runtime calls (`jsxDEV`) in the compiled module. */
  readonly dev?: boolean;
  /** Scope id for scoped styles. Generated when omitted. */
  readonly scopeId?: string;
  /** JSX import source. Defaults to "@jobet1995/core". */
  readonly jsxImportSource?: string;
}

/** Result of compiling a `.trs` file into a component module and CSS. */
export interface SfcCompileResult {
  /** Compiled ESM component module. */
  readonly code: string;
  /** Compiled CSS for the `@style` section, or `null` when there is none. */
  readonly css: string | null;
  /** Parsed descriptor the compilation was based on. */
  readonly descriptor: SfcDescriptor;
  /** Source map, once the compiler emits maps. */
  readonly map?: unknown;
}
