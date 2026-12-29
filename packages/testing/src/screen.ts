// Query helpers over the currently active test container.
import { getActiveContainer } from './cleanup.js';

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

function normalizeText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function matchesText(element: Element, matcher: string | RegExp): boolean {
  const text = normalizeText(element.textContent ?? '');
  if (typeof matcher === 'string') {
    return text === normalizeText(matcher);
  }
  matcher.lastIndex = 0;
  const matched = matcher.test(text);
  matcher.lastIndex = 0;
  return matched;
}

function describeMatcher(matcher: string | RegExp): string {
  return typeof matcher === 'string' ? JSON.stringify(matcher) : String(matcher);
}

function queryText(root: Element, matcher: string | RegExp): Element | null {
  let best: Element | null = null;
  let bestDepth = -1;

  const visit = (element: Element, depth: number): void => {
    if (matchesText(element, matcher) && depth > bestDepth) {
      best = element;
      bestDepth = depth;
    }
    const children = element.children;
    for (let index = 0; index < children.length; index += 1) {
      const child = children[index];
      if (child !== undefined) visit(child, depth + 1);
    }
  };

  visit(root, 0);
  return best;
}

function queryRole(root: Element, role: string): Element | null {
  const queue: Element[] = [root];
  for (let index = 0; index < queue.length; index += 1) {
    const element = queue[index];
    if (element === undefined) continue;
    if (element.getAttribute('role') === role) return element;
    const children = element.children;
    for (let childIndex = 0; childIndex < children.length; childIndex += 1) {
      const child = children[childIndex];
      if (child !== undefined) queue.push(child);
    }
  }
  return null;
}

function requireContainer(method: string): Element {
  const container = getActiveContainer();
  if (container === null) {
    throw new Error(
      `@jobet1995/testing: no active render found for screen.${method}(); call render() first.`,
    );
  }
  return container;
}

/** Queries bound to the most recent `render()` result. */
export const screen: Screen = {
  getByText(text: string | RegExp): Element {
    const container = requireContainer('getByText');
    const match = queryText(container, text);
    if (match === null) {
      throw new Error(
        `@jobet1995/testing: unable to find an element with text ${describeMatcher(text)}.`,
      );
    }
    return match;
  },

  queryByText(text: string | RegExp): Element | null {
    const container = getActiveContainer();
    if (container === null) return null;
    return queryText(container, text);
  },

  getByRole(role: string): Element {
    const container = requireContainer('getByRole');
    const match = queryRole(container, role);
    if (match === null) {
      throw new Error(`@jobet1995/testing: unable to find an element with role "${role}".`);
    }
    return match;
  },

  queryByRole(role: string): Element | null {
    const container = getActiveContainer();
    if (container === null) return null;
    return queryRole(container, role);
  },
};
