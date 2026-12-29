// Fixture for future fine-grained reactivity integration tests.
// TODO(Phase 1): replace the static output with a signal-backed value once
// @tarsier/reactivity and @tarsier/runtime-dom are implemented.
import type { JSX } from '@tarsier/core/jsx-runtime';

export function ReactiveCounter(): JSX.Element {
  return (
    <output data-testid="count" data-placeholder="true">
      0
    </output>
  );
}
