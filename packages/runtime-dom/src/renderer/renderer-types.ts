// Public types for the browser DOM renderer.
import type { RendererAdapter } from '@tarsierjs/core';
import type { DomContainer } from '../elements/element-types.js';

/** Browser renderer adapter that mounts component trees into DOM containers. */
export type DomRenderer = RendererAdapter<DomContainer>;

/** Options for `createRenderer`. */
export interface RendererOptions {
  /** Document used to create nodes. Defaults to the global `document`. */
  readonly document?: Document;
}
