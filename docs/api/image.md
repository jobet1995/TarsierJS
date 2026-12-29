---
title: Image API
---

# `@tarsierjs/image` API

Responsive, layout-shift-safe `Image` component and deterministic build-time optimization planning.

## Exports

| Export          | Kind      | Description                                                                                 |
| --------------- | --------- | ------------------------------------------------------------------------------------------- |
| `Image`         | component | Renders a responsive `<img>` with required `alt`, intrinsic dimensions, and lazy loading    |
| `optimizeImage` | function  | Plans content-hashed AVIF/WebP/legacy variants and a `srcset`, registering them for `Image` |

## Types

- `ImageFormat` — `'avif' | 'webp' | 'png' | 'jpg'`.
- `ImageProps` — `{ src, alt, width?, height?, sizes?, loading? = 'lazy', decoding? = 'async',
priority?, class? }`.
- `ImageOptimizerOptions` — `{ formats?, widths?, quality? }`.
- `ImageTransformResult` — `{ src, srcset, width, height }`.

## Usage

```ts
import { optimizeImage } from '@tarsierjs/image';

const result = await optimizeImage('/images/hero-1200x630.png', {
  formats: ['avif', 'webp', 'png'],
  widths: [320, 640, 960],
  quality: 80,
});
// result: { src, srcset, width, height }
```

```tsx
import { Image } from '@tarsierjs/image';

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

## Semantics

### `Image`

- Validates that `src` is a non-empty string, `alt` is a string (an empty string is allowed for
  decorative images), and provided `width`/`height` are positive finite numbers.
- Defaults to `loading="lazy"` and `decoding="async"`. `priority` sets `loading="eager"` and
  `fetchpriority="high"`. Supports `sizes`, `loading`, `decoding`, and `class`.
- Looks up a planned manifest entry registered by `optimizeImage()` for the same trimmed `src`; when
  present it applies the hashed manifest `src`, `srcset`, and fallback dimensions. Explicit
  `width`/`height` props override planned dimensions.
- Returns a Tarsier `img` descriptor and works in `.tsx`, `.trs`, and SSR.

### `optimizeImage`

- **Planning, not encoding:** no native encoder or CDN is bundled; the function validates options
  and deterministically plans output URLs, `srcset`, and dimensions. Actual image conversion must be
  performed by an external encoder/build pipeline using the provided format/width/quality options.
- Defaults: formats `['avif', 'webp', original]`, widths `[320, 640, 960, 1280, 1920]`, quality `80`.
- Validates formats, non-empty positive integer widths (deduplicated/sorted), and quality 1–100.
- Variant URLs include a content hash derived from source path, format, width, and quality, and the
  `src` uses the original format when included (otherwise the last requested format).
- Dimensions are inferred from `WxH` in the source filename/path or `?w=&h=` query parameters when
  present; height is scaled proportionally to the largest width. Without dimensions, height falls
  back to the largest width (square placeholder) until real metadata is supplied.
- Each successful call registers the plan in an in-memory manifest consumed by `Image`.

## See also

- [Ecosystem modules](/advanced/ecosystem)
- [Components](/fundamentals/components)
