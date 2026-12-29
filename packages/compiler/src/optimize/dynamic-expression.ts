// Dynamic expression classification placeholder.
// TODO(Phase 2): implement the conservative check that decides whether a JSX
// child or attribute expression depends on runtime state.
import type * as ts from 'typescript';

/**
 * Returns whether `node` is a dynamic expression that must stay reactive.
 *
 * @throws Error until the Phase 2 compiler is implemented.
 */
export function isDynamicExpression(node: ts.Node): boolean {
  void node;
  throw new Error('@tarsier/compiler: isDynamicExpression() is not implemented yet.');
}
