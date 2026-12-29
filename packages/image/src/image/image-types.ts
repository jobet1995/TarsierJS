// Public types for responsive images and build-time image optimization.

/** Props for the `Image` component. */
export interface ImageProps {
  /** Source image path or URL. */
  readonly src: string;
  /** Alternative text; required for accessibility. */
  readonly alt: string;
  /** Intrinsic width in pixels, used to prevent layout shifts. */
  readonly width?: number;
  /** Intrinsic height in pixels, used to prevent layout shifts. */
  readonly height?: number;
  /** Sizes attribute for responsive `srcset` selection. */
  readonly sizes?: string;
  /** Native loading hint. Defaults to `"lazy"`. */
  readonly loading?: 'eager' | 'lazy';
  /** Native decoding hint. */
  readonly decoding?: 'async' | 'auto' | 'sync';
  /** Marks the image as high priority (equivalent to eager loading + high fetch priority). */
  readonly priority?: boolean;
  readonly class?: string;
}

/** Output formats supported by the image optimizer. */
export type ImageFormat = 'avif' | 'webp' | 'png' | 'jpg';

/** Options for `optimizeImage` and the Vite image plugin. */
export interface ImageOptimizerOptions {
  /** Output formats to generate. Defaults to `["avif", "webp"]` plus the original. */
  readonly formats?: readonly ImageFormat[];
  /** Widths to generate for responsive `srcset` entries. */
  readonly widths?: readonly number[];
  /** Encoder quality (1-100). */
  readonly quality?: number;
}

/** Result of optimizing one image. */
export interface ImageTransformResult {
  readonly src: string;
  readonly srcset: string;
  readonly width: number;
  readonly height: number;
}
