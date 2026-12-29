// Public type re-exports for @jobet1995/compiler.

export type { CompilerAst, TransformOptions } from '../ast/ast-types.js';
export type { CompilerDiagnostic, DiagnosticSeverity } from '../diagnostics/compiler-errors.js';
export type { StaticAnalysisResult } from '../optimize/static-analysis.js';
export type { TarsierPluginOptions } from '../plugins/vite-plugin.js';
export type {
  SfcCompileOptions,
  SfcCompileResult,
  SfcDescriptor,
  SfcSourceLocation,
  SfcStyleBlock,
  SfcStyleMode,
} from '../sfc/sfc-types.js';
