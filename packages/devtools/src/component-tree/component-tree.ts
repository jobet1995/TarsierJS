// Component tree snapshot placeholder.
// TODO(Phase 3): capture the live component hierarchy from @tarsier/core once
// the runtime exposes the required inspection hooks.

/** A node in the inspected component tree. */
export interface ComponentTreeNode {
  readonly id: string;
  readonly name: string;
  readonly children: readonly ComponentTreeNode[];
}

/**
 * Returns the current component tree, or `null` when nothing is mounted.
 *
 * @throws Error until the Phase 3 devtools are implemented.
 */
export function getComponentTree(): ComponentTreeNode | null {
  throw new Error('@tarsier/devtools: component tree inspection is not implemented yet.');
}
