// Shared DOM types for element creation and rendering.

/** DOM node types that can contain a rendered Tarsier.js tree. */
export type DomContainer = Element | DocumentFragment;

/** Primitive values that can be placed directly into the DOM as text. */
export type DomText = string | number | bigint;

/** Values accepted by low-level DOM insertion helpers. */
export type DomChild = Node | DomText | boolean | null | undefined;
