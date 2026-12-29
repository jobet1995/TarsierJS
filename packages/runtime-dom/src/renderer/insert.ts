// Low-level DOM insertion placeholder.
// TODO(Phase 1): insert `child` before `anchor` (or append when `anchor` is
// null/undefined) and keep fragment anchors in sync.
export function insert(parent: Node, child: Node, anchor?: Node | null): void {
  void parent;
  void child;
  void anchor;
  throw new Error('@tarsier/runtime-dom: insert() is not implemented yet.');
}
