// Build orchestrator placeholder for all workspace packages.
//
// TODO(Phase 2+): orchestrate per-package builds (tsc -b plus any Vite/Rollup
// library bundles), validate emitted entry points, and fail loudly when a
// package fails or produces no output.
//
// The current scaffold builds every package with `npm run build` (`tsc -b`).
// This script intentionally throws instead of reporting success.
throw new Error(
  'scripts/build-packages.ts is not implemented yet. Use "npm run build" (tsc -b) for the current scaffold.',
);
