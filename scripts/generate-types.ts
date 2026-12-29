// Ambient type generation placeholder.
//
// TODO(Phase 2+): generate any checked-in ambient type bundles that cannot be
// emitted by tsc (for example, if global JSX declarations become part of the
// published surface). Today the JSX namespace is emitted from
// packages/core/src/jsx-runtime/index.ts and nothing needs generating.
//
// This script intentionally throws instead of reporting success.
throw new Error(
  'scripts/generate-types.ts is not implemented yet. No generated type bundles exist in the current scaffold.',
);
