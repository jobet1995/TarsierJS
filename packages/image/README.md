# @tarsier/image

> Responsive Image component and build-time image optimization for Tarsier.js.

**Status:** scaffolding only (Phase 6 priority). Both runtime exports are typed placeholders that
throw a "not implemented" error.

## Responsibility

- `image/` — `Image` component plus `optimizeImage` and image option/result types

```text
<Image src="/images/hero.png" alt="Tarsier at dusk" width={1200} height={630} priority />
```

## Existing exports

| Export          | Kind      | Current state        |
| --------------- | --------- | -------------------- |
| `Image`         | component | Throws when rendered |
| `optimizeImage` | function  | Placeholder (throws) |

Types: `ImageProps`, `ImageFormat`, `ImageOptimizerOptions`, `ImageTransformResult`.

## Design notes

- **Build-time, not a runtime service:** `optimizeImage` is intended for the build pipeline (via a
  Vite plugin) to emit content-hashed AVIF/WebP/legacy variants; the `Image` component consumes the
  generated manifest. No third-party image CDN is required.
- `alt` is required, width/height prevent layout shift, and `loading` defaults to `lazy` with an
  explicit `priority` opt-in for above-the-fold images.
- Fine-grained updates: changing `src`/`sizes` updates only the affected attributes through
  `@tarsier/runtime-dom`.
- Choice of encoder backend is an open decision and will be documented when implemented.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/core`
