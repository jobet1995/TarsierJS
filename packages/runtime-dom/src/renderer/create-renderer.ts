// Browser renderer factory.
import type { AnyComponent, RenderHandle } from '@tarsierjs/core';
import type { DomContainer } from '../elements/element-types.js';
import { mountWithDocument } from './dom-renderer.js';
import type { DomRenderer, RendererOptions } from './renderer-types.js';

/** Creates the browser DOM renderer adapter consumed by `createApp`. */
export function createRenderer(options?: RendererOptions): DomRenderer {
  const documentOption = options?.document;
  return {
    mount(component: AnyComponent, container: DomContainer): RenderHandle {
      return mountWithDocument(component, container, documentOption);
    },
  };
}
