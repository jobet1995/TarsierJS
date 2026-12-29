// Fine-grained dynamic child binding.
import { createEffect, createRoot } from '@tarsierjs/reactivity';
import type { DomChild } from '../elements/element-types.js';

/** Produces the current child value for a dynamic binding. */
export type ChildSource = () => DomChild;

function toNodes(value: DomChild, document: Document): Node[] {
  if (value === null || value === undefined || typeof value === 'boolean') return [];
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    return [document.createTextNode(String(value))];
  }
  return [value];
}

/**
 * Mounts a reactive child source into `parent` before `anchor` and returns a
 * disposer that removes the binding and its current nodes.
 */
export function createDynamicChild(
  parent: Node,
  source: ChildSource,
  anchor?: Node | null,
): () => void {
  const document = parent.ownerDocument ?? globalThis.document;
  if (!document) {
    throw new Error('@tarsierjs/runtime-dom: a Document is required for createDynamicChild().');
  }

  let nodes: Node[] = [];
  let fallbackAnchor: Node | null = anchor ?? null;

  const dispose = createRoot((disposeRoot) => {
    createEffect(() => {
      const nextNodes = toNodes(source(), document);
      const after =
        nodes.length > 0 ? (nodes[nodes.length - 1]?.nextSibling ?? null) : fallbackAnchor;

      for (const node of nodes) {
        node.parentNode?.removeChild(node);
      }

      const insertionAnchor = after && after.parentNode === parent ? after : null;
      for (const node of nextNodes) {
        if (insertionAnchor) {
          parent.insertBefore(node, insertionAnchor);
        } else {
          parent.appendChild(node);
        }
      }

      nodes = nextNodes;
      fallbackAnchor = after;
    });
    return disposeRoot;
  });

  let active = true;
  return () => {
    if (!active) return;
    active = false;
    dispose();
    for (const node of nodes) {
      node.parentNode?.removeChild(node);
    }
    nodes = [];
  };
}
