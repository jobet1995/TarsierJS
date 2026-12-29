// Custom test matchers placeholder.
//
// TODO(Phase 3): register these matchers with Vitest's `expect.extend` once the
// runtime can produce mountable DOM output. Vitest is intentionally not
// imported yet, so this package carries no unused peer dependency.

/**
 * Custom matcher names Tarsier.js plans to add to Vitest's `expect`.
 *
 * @typeParam R - return type of the matcher (Vitest passes its assertion type).
 */
export interface TarsierMatchers<R = void> {
  /** Asserts that an element's text content matches. */
  toHaveText(expected: string | RegExp): R;
  /** Asserts that an element is currently visible. */
  toBeVisible(): R;
}
