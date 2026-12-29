# @jobet1995/image

> Responsive, layout-shift-safe images and deterministic build-time image optimization planning
> for Tarsier.js.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export          | Description                                                                               |
| --------------- | ----------------------------------------------------------------------------------------- |
| `Image`         | Renders a responsive `<img>` with required `alt`, intrinsic dimensions, and lazy loading  |
| `optimizeImage` | Plans content-hashed AVIF/WebP/legacy variants and a `srcset`; registers them for `Image` |

Types: `ImageProps`, `ImageFormat` (`'avif' | 'webp' | 'png' | 'jpg'`), `ImageOptimizerOptions`,
`ImageTransformResult`.

## Usage

```ts
import { optimizeImage } from '@jobet1995/image';

const result = await optimizeImage('/images/hero-1200x630.png', {
  formats: ['avif', 'webp', 'png'],
  widths: [320, 640, 960],
  quality: 80,
});
// result: { src, srcset, width, height }
```

```tsx
import { Image } from '@jobet1995/image';

export function Hero() {
  return (
    <Image
      src="/images/hero-1200x630.png"
      alt="Tarsier on a branch"
      width={1200}
      height={630}
      sizes="(max-width: 768px) 100vw, 640px"
      priority
    />
  );
}
```

## Behaviour

- **`Image`:**
  - `alt` is required (may be empty for decorative images); `src` must be non-empty.
  - `width`/`height` must be positive finite numbers when provided and prevent layout shift; they
    fall back to planned dimensions from `optimizeImage` when available.
  - Loading defaults to `"lazy"` and decoding to `"async"`; `priority` sets `loading="eager"` and
    `fetchpriority="high"`. Supports `sizes`, `loading`, `decoding`, and `class`.
  - When `optimizeImage()` has planned variants for `src`, the hashed manifest `src`, `srcset`,
    and fallback dimensions are applied automatically.
- **`optimizeImage`:**
  - Defaults: formats `['avif', 'webp', original]`, widths `[320, 640, 960, 1280, 1920]`, quality
    `80`.
  - Validates formats, positive integer widths, and quality (1–100); produces deterministic
    content-hashed URLs and `srcset` entries, inferring aspect ratio from `WxH` in the source path
    or `?w=&h=` query parameters when present.
  - **Planning only:** actual AVIF/WebP encoding requires an external encoder; this package does
    not bundle a native image encoder or CDN service.
- Platform-neutral component built on `@jobet1995/core`; works in `.tsx`, `.trs`, and SSR.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@jobet1995/core`
