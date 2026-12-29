// Low-level DOM insertion helper.
/**
 * Inserts `child` before `anchor`, or appends it when `anchor` is absent or not
 * a child of `parent`.
 */
export function insert(parent: Node, child: Node, anchor?: Node | null): void {
  if (anchor && anchor.parentNode === parent) {
    parent.insertBefore(child, anchor);
    return;
  }
  parent.appendChild(child);
}
