// Event helper placeholders.
// TODO(Phase 3): dispatch real DOM events with happy-dom and return whether
// the event was not canceled.
// TODO(Phase 3): add higher-level helpers (input, change, submit, keyboard)
// once form bindings exist in @tarsier/runtime-dom.

/** Options for synthetic event helpers. */
export interface FireEventOptions {
  readonly bubbles?: boolean;
  readonly cancelable?: boolean;
  readonly detail?: unknown;
}

/**
 * Dispatches a DOM event on `element`.
 *
 * @returns `true` when the event was not canceled.
 * @throws Error until the Phase 3 testing utilities are implemented.
 */
export function fireEvent(element: Element, event: Event): boolean {
  void element;
  void event;
  throw new Error('@tarsier/testing: fireEvent() is not implemented yet.');
}

/**
 * Dispatches a bubbling, cancelable click event.
 *
 * @throws Error until the Phase 3 testing utilities are implemented.
 */
export function click(element: Element, options?: FireEventOptions): boolean {
  void element;
  void options;
  throw new Error('@tarsier/testing: click() is not implemented yet.');
}
