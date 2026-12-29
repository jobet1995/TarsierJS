// Query helpers over the currently rendered test container.
// TODO(Phase 3): back these queries with the most recent `render()` result.

/** Query helpers bound to the active test container. */
export interface Screen {
  /** Returns the element whose text matches `text`, or throws when missing. */
  getByText(text: string | RegExp): Element;
  /** Returns the element whose text matches `text`, or `null` when missing. */
  queryByText(text: string | RegExp): Element | null;
  /** Returns the first element with the given ARIA role, or throws when missing. */
  getByRole(role: string): Element;
  /** Returns the first element with the given ARIA role, or `null` when missing. */
  queryByRole(role: string): Element | null;
}

function notImplemented(method: string): never {
  throw new Error(`@tarsier/testing: screen.${method}() is not implemented yet.`);
}

/**
 * Queries bound to the most recent `render()` result.
 *
 * Every method is a placeholder that throws until Phase 3.
 */
export const screen: Screen = {
  getByText(): Element {
    return notImplemented('getByText');
  },
  queryByText(): Element | null {
    return notImplemented('queryByText');
  },
  getByRole(): Element {
    return notImplemented('getByRole');
  },
  queryByRole(): Element | null {
    return notImplemented('queryByRole');
  },
};
