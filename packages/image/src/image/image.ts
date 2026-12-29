// Responsive `Image` component placeholder.
// TODO(Phase 6): render a responsive <picture>/<img> with width/height, lazy
// loading defaults, fetch priority for `priority`, and build-generated srcset.
// Use @tarsier/runtime-dom bindings so only changed attributes update.
import type { ComponentReturn } from '@tarsier/core';
import type { ImageProps } from './image-types.js';

/**
 * Responsive, layout-shift-safe image component.
 *
 * @throws Error when rendered, until the Phase 6 image layer is implemented.
 */
export function Image(props: ImageProps): ComponentReturn {
  void props;
  throw new Error('@tarsier/image: Image is not implemented yet.');
}
