// Public entry point for @tarsier/compiler.
//
// Phase 2 priority: implement parsing, transforms, analysis, and code
// generation on top of the TypeScript compiler API, including `.trs`
// single-file components (parseSfc / compileSfc). The Vite plugin is exposed
// separately through the `@tarsier/compiler/vite` subpath.
export { parseSourceFile } from './parser/parser.js';
export { parseSfc } from './sfc/parse-sfc.js';
export { compileSfc } from './sfc/compile-sfc.js';
export { transformJsx } from './transform/transform-jsx.js';
export { transformTypeScript } from './transform/transform-typescript.js';
export { analyzeStaticJsx } from './optimize/static-analysis.js';
export { isDynamicExpression } from './optimize/dynamic-expression.js';
export { generateCode } from './codegen/generate-code.js';
export { formatDiagnostic } from './diagnostics/compiler-errors.js';
export type * from './types/index.js';
