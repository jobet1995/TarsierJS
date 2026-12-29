// Deterministic, platform-neutral head entry manager.
import type { HeadEntry, HeadManager, HeadOptions, ResolvedHead } from './head-types.js';

function cloneEntry(entry: HeadEntry): HeadEntry {
  const attrs = entry.attrs === undefined ? undefined : Object.freeze({ ...entry.attrs });
  return Object.freeze({
    tag: entry.tag,
    ...(attrs === undefined ? {} : { attrs }),
    ...(entry.text === undefined ? {} : { text: entry.text }),
    ...(entry.key === undefined ? {} : { key: entry.key }),
  });
}

/**
 * Creates a document head manager.
 *
 * Entries with a `key` replace the existing entry at the same position (or
 * append when new). Unkeyed entries append in call order. `resolve()` extracts
 * title entries into the resolved `title` field and returns the remaining
 * entries in insertion order, without touching any browser globals.
 */
export function createHead(options?: HeadOptions): HeadManager {
  const titleTemplate = options?.titleTemplate;
  const defaultTitle = options?.defaultTitle;
  const entries: HeadEntry[] = [];

  function set(entry: HeadEntry): void {
    const copy = cloneEntry(entry);
    if (copy.key !== undefined) {
      const existingIndex = entries.findIndex((candidate) => candidate.key === copy.key);
      if (existingIndex !== -1) {
        entries[existingIndex] = copy;
        return;
      }
    }
    entries.push(copy);
  }

  function remove(key: string): void {
    for (let index = entries.length - 1; index >= 0; index -= 1) {
      if (entries[index]?.key === key) {
        entries.splice(index, 1);
      }
    }
  }

  function clear(): void {
    entries.length = 0;
  }

  function resolve(): ResolvedHead {
    let pageTitle: string | undefined;
    let hasTitle = false;
    const resolvedEntries: HeadEntry[] = [];

    for (const entry of entries) {
      if (entry.tag === 'title') {
        if (entry.text !== undefined) {
          pageTitle = entry.text;
          hasTitle = true;
        }
        continue;
      }
      resolvedEntries.push(entry);
    }

    let title: string | null = null;
    if (hasTitle && pageTitle !== undefined) {
      title = titleTemplate === undefined ? pageTitle : titleTemplate.split('%s').join(pageTitle);
    } else if (defaultTitle !== undefined) {
      title = defaultTitle;
    }

    return Object.freeze({
      title,
      entries: Object.freeze(resolvedEntries),
    });
  }

  return { set, remove, clear, resolve };
}
