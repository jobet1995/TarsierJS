// Responsive, layout-shift-safe image component.
import type { ComponentReturn } from '@jobet1995/core';
import { jsx } from '@jobet1995/core/jsx-runtime';
import type { ImageProps } from './image-types.js';
import { getOptimizedImage } from './optimize-image.js';

function fail(message: string): never {
  throw new Error(`@jobet1995/image: Image: ${message}`);
}

function assertDimension(value: number | undefined, name: string): void {
  if (value === undefined) return;
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    fail(`"${name}" must be a positive finite number when provided.`);
  }
}

/**
 * Responsive, layout-shift-safe `<img>` component.
 *
 * `alt` is required, intrinsic `width`/`height` prevent layout shift, and
 * loading defaults to `"lazy"` unless `priority` opts into eager loading and
 * high fetch priority. When `optimizeImage()` has planned variants for `src`,
 * the hashed manifest `src`, `srcset`, and fallback intrinsic dimensions are
 * applied automatically.
 */
export function Image(props: ImageProps): ComponentReturn {
  if (typeof props !== 'object' || props === null) {
    fail('props are required.');
  }
  if (typeof props.src !== 'string' || props.src.trim().length === 0) {
    fail('requires a non-empty "src".');
  }
  if (typeof props.alt !== 'string') {
    fail('requires "alt" text for accessibility.');
  }
  assertDimension(props.width, 'width');
  assertDimension(props.height, 'height');

  const priority = props.priority === true;
  const optimized = getOptimizedImage(props.src);
  const width = props.width ?? optimized?.width;
  const height = props.height ?? optimized?.height;

  const attributes: Record<string, unknown> = {
    src: optimized?.src ?? props.src,
    alt: props.alt,
    loading: priority ? 'eager' : (props.loading ?? 'lazy'),
    decoding: props.decoding ?? 'async',
  };
  if (width !== undefined) attributes['width'] = width;
  if (height !== undefined) attributes['height'] = height;
  if (props.sizes !== undefined) attributes['sizes'] = props.sizes;
  if (optimized !== undefined) attributes['srcSet'] = optimized.srcset;
  if (priority) attributes['fetchpriority'] = 'high';
  if (props.class !== undefined) attributes['class'] = props.class;

  return jsx('img', attributes);
}
