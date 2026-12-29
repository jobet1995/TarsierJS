// Package verification placeholder.
//
// TODO(Phase 2+): verify every workspace package:
//   - package.json is valid and every entry point exists after a build
//   - `exports`, `main`, `types`, and `bin` targets resolve
//   - `npm pack --dry-run` contains only intended files
//   - the dependency graph matches the documented architecture (no cycles,
//     core never depends on runtime-dom, SSR stays DOM-free)
//
// This script intentionally throws instead of reporting success.
throw new Error(
  'scripts/verify-packages.ts is not implemented yet. Package verification has not been performed.',
);
