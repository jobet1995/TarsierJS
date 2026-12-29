// Public entry point for @tarsier/runtime-dom.
//
// Phase 1 priority: replace the placeholder throws with a direct DOM renderer
// that subscribes to fine-grained reactive bindings and updates only the
// affected nodes.
export { createRenderer } from './renderer/create-renderer.js';
export { mount } from './renderer/mount.js';
export { unmount } from './renderer/unmount.js';
export { insert } from './renderer/insert.js';
export { createElement } from './elements/create-element.js';
export { createTextNode } from './elements/create-text-node.js';
export { createFragment } from './elements/create-fragment.js';
export { setAttribute } from './attributes/set-attribute.js';
export { setProperty } from './attributes/set-property.js';
export { setClass } from './attributes/class.js';
export { setStyle } from './attributes/style.js';
export { addEventListener } from './events/event-listener.js';
export { applyShow } from './directives/show.js';
export { applyRef } from './directives/ref.js';
export { createDynamicChild } from './bindings/dynamic-child.js';
export { createDynamicAttribute } from './bindings/dynamic-attribute.js';
export type * from './types/index.js';
