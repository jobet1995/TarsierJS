// Custom matcher type declarations.
//
// Vitest is intentionally not imported so this package carries no runtime or
// peer dependency on it; the interface describes matchers for consumers that
// register them with `expect.extend`.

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
