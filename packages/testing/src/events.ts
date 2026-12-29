// DOM event helpers for tests.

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
 */
export function fireEvent(element: Element, event: Event): boolean {
  element.dispatchEvent(event);
  return !event.defaultPrevented;
}

/**
 * Dispatches a bubbling, cancelable click event.
 *
 * Additional options override the defaults (`bubbles: true`, `cancelable: true`).
 *
 * @returns `true` when the event was not canceled.
 */
export function click(element: Element, options?: FireEventOptions): boolean {
  const init = {
    bubbles: true,
    cancelable: true,
    ...(options ?? {}),
  } as unknown as MouseEventInit;
  const event = new MouseEvent('click', init);
  return fireEvent(element, event);
}
