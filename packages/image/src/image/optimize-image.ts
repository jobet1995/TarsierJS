// Image optimizer placeholder.
// TODO(Phase 6): implement build-time optimization (AVIF/WebP/resize) with a
// pluggable encoder backend, content-hashed output filenames, and a manifest
// consumed by the `Image` component. Prefer local build-time work over a
// runtime image service.
import type { ImageOptimizerOptions, ImageTransformResult } from './image-types.js';

/**
 * Optimizes one local image into responsive variants.
 *
 * @throws Error until the Phase 6 image layer is implemented.
 */
export function optimizeImage(
  source: string,
  options?: ImageOptimizerOptions,
): Promise<ImageTransformResult> {
  void source;
  void options;
  throw new Error('@tarsier/image: optimizeImage() is not implemented yet.');
}
