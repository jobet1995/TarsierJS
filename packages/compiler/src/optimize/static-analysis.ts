// Static JSX analysis placeholder.
// TODO(Phase 2): classify JSX subtrees as static or dynamic using the
// TypeScript AST so static regions can be hoisted later.
import type * as ts from 'typescript';

/** Summary produced by static analysis of a source file. */
export interface StaticAnalysisResult {
  /** Number of JSX nodes that can be hoisted as static templates. */
  readonly staticNodeCount: number;
  /** Number of JSX nodes that depend on dynamic expressions. */
  readonly dynamicNodeCount: number;
}

/**
 * Analyses JSX subtrees in `sourceFile` for static/dynamic regions.
 *
 * @throws Error until the Phase 2 compiler is implemented.
 */
export function analyzeStaticJsx(sourceFile: ts.SourceFile): StaticAnalysisResult {
  void sourceFile;
  throw new Error('@tarsier/compiler: analyzeStaticJsx() is not implemented yet.');
}
