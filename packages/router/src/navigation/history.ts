// History adapter over the browser history API with an in-memory fallback for
// non-browser environments (tests and SSR).
import { joinBase, normalizeBase, normalizePathname } from '../utilities/location.js';
import { parsePath } from '../utilities/parse-path.js';

/** Options for `createHistoryAdapter`. */
export interface HistoryOptions {
  /** Base path prepended to every location. */
  readonly base?: string;
}

/** Minimal history adapter used by the router. */
export interface HistoryAdapter {
  readonly location: string;
  push(to: string): void;
  replace(to: string): void;
  back(): void;
  listen(listener: (location: string) => void): () => void;
}

interface HistoryLike {
  pushState(data: unknown, unused: string, url?: string | null): void;
  replaceState(data: unknown, unused: string, url?: string | null): void;
  back(): void;
}

interface LocationLike {
  readonly pathname?: string;
  readonly search?: string;
  readonly hash?: string;
  readonly href?: string;
}

interface WindowLike {
  readonly history: HistoryLike;
  readonly location?: LocationLike | string;
  addEventListener?(type: string, listener: () => void): void;
  removeEventListener?(type: string, listener: () => void): void;
}

function resolveWindow(): WindowLike | null {
  const candidate = (globalThis as unknown as { window?: unknown }).window;
  if (typeof candidate !== 'object' || candidate === null) return null;
  const record = candidate as { history?: unknown };
  const history = record.history;
  if (typeof history !== 'object' || history === null) return null;
  const methods = history as Partial<HistoryLike>;
  if (
    typeof methods.pushState !== 'function' ||
    typeof methods.replaceState !== 'function' ||
    typeof methods.back !== 'function'
  ) {
    return null;
  }
  return candidate as unknown as WindowLike;
}

function readWindowLocation(win: WindowLike): string {
  const location = win.location;
  if (typeof location === 'string') {
    return location.length > 0 ? location : '/';
  }
  if (location !== undefined && location !== null) {
    if (typeof location.pathname === 'string') {
      return `${location.pathname}${location.search ?? ''}${location.hash ?? ''}`;
    }
    if (typeof location.href === 'string') {
      const href = location.href;
      const schemeIndex = href.indexOf('://');
      let rest = href;
      if (schemeIndex !== -1) {
        const pathIndex = href.indexOf('/', schemeIndex + 3);
        rest = pathIndex === -1 ? '/' : href.slice(pathIndex);
      }
      const parsed = parsePath(rest);
      return `${parsed.pathname.length > 0 ? parsed.pathname : '/'}${parsed.search}${parsed.hash}`;
    }
  }
  return '/';
}

function resolveHistoryUrl(to: string, base: string, current: string): string {
  if (/^[a-zA-Z][a-zA-Z\d+.-]*:\/\//.test(to)) return to;

  if (to.startsWith('#')) {
    const hashIndex = current.indexOf('#');
    const withoutHash = hashIndex === -1 ? current : current.slice(0, hashIndex);
    return `${withoutHash}${to}`;
  }

  const currentParsed = parsePath(current);
  if (to.startsWith('?')) {
    return `${currentParsed.pathname}${to}`;
  }

  const parsed = parsePath(to);
  const pathname =
    parsed.pathname.length > 0
      ? normalizePathname(parsed.pathname)
      : normalizePathname(currentParsed.pathname);
  const joined = joinBase(pathname, base);
  return `${joined}${parsed.search}${parsed.hash}`;
}

/**
 * Creates a history adapter for the current platform.
 *
 * When a browser `window` with a History API is available, entries are stored
 * through `window.history` and `popstate` drives listener notifications.
 * Otherwise (Node tests, SSR) an isolated in-memory history is used.
 */
export function createHistoryAdapter(options?: HistoryOptions): HistoryAdapter {
  const base = normalizeBase(options?.base);
  const win = resolveWindow();

  if (win !== null) {
    const listeners = new Set<(location: string) => void>();
    let lastLive = readWindowLocation(win);
    let currentLocation = lastLive;

    const sync = (): string => {
      const live = readWindowLocation(win);
      if (live !== lastLive) {
        lastLive = live;
        currentLocation = live;
      }
      return currentLocation;
    };

    const notify = (location: string): void => {
      for (const listener of [...listeners]) {
        listener(location);
      }
    };

    const handlePopState = (): void => {
      const live = readWindowLocation(win);
      lastLive = live;
      currentLocation = live;
      notify(currentLocation);
    };

    return {
      get location(): string {
        return sync();
      },

      push(to: string): void {
        const current = sync();
        const url = resolveHistoryUrl(to, base, current);
        const previousLive = lastLive;
        win.history.pushState(null, '', url);
        const live = readWindowLocation(win);
        if (live !== previousLive) {
          lastLive = live;
          currentLocation = live;
        } else {
          currentLocation = url;
        }
        notify(currentLocation);
      },

      replace(to: string): void {
        const current = sync();
        const url = resolveHistoryUrl(to, base, current);
        const previousLive = lastLive;
        win.history.replaceState(null, '', url);
        const live = readWindowLocation(win);
        if (live !== previousLive) {
          lastLive = live;
          currentLocation = live;
        } else {
          currentLocation = url;
        }
        notify(currentLocation);
      },

      back(): void {
        win.history.back();
      },

      listen(listener: (location: string) => void): () => void {
        const isFirst = listeners.size === 0;
        listeners.add(listener);
        if (isFirst && typeof win.addEventListener === 'function') {
          win.addEventListener('popstate', handlePopState);
        }
        let active = true;
        return () => {
          if (!active) return;
          active = false;
          listeners.delete(listener);
          if (listeners.size === 0 && typeof win.removeEventListener === 'function') {
            win.removeEventListener('popstate', handlePopState);
          }
        };
      },
    };
  }

  // In-memory fallback.
  const initialLocation = base.length > 0 ? joinBase('/', base) : '/';
  let entries: string[] = [initialLocation];
  let index = 0;
  const listeners = new Set<(location: string) => void>();

  const currentLocation = (): string => entries[index] ?? initialLocation;

  const notify = (location: string): void => {
    for (const listener of [...listeners]) {
      listener(location);
    }
  };

  return {
    get location(): string {
      return currentLocation();
    },

    push(to: string): void {
      const url = resolveHistoryUrl(to, base, currentLocation());
      entries = entries.slice(0, index + 1);
      entries.push(url);
      index = entries.length - 1;
      notify(url);
    },

    replace(to: string): void {
      const url = resolveHistoryUrl(to, base, currentLocation());
      entries[index] = url;
      notify(url);
    },

    back(): void {
      if (index > 0) {
        index -= 1;
        notify(currentLocation());
      }
    },

    listen(listener: (location: string) => void): () => void {
      listeners.add(listener);
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        listeners.delete(listener);
      };
    },
  };
}
