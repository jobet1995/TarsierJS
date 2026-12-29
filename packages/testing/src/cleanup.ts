// Mount registry and cleanup for test renders.

interface RenderRecord {
  readonly container: Element;
  readonly isDefault: boolean;
  dispose(): void;
}

const records: RenderRecord[] = [];

/** Registers a mounted render tree. Internal to @tarsierjs/testing. */
export function registerRender(record: RenderRecord): void {
  records.push(record);
}

/** Removes a render tree from the active registry. Internal to @tarsierjs/testing. */
export function unregisterRender(record: RenderRecord): void {
  const index = records.lastIndexOf(record);
  if (index !== -1) records.splice(index, 1);
}

/** Returns the container for the most recent active render. Internal to @tarsierjs/testing. */
export function getActiveContainer(): Element | null {
  const record = records[records.length - 1];
  return record === undefined ? null : record.container;
}

/**
 * Unmounts every tree rendered through `render` in the current test file and
 * removes default containers created by `render`.
 *
 * Safe to call when nothing has been rendered.
 */
export function cleanup(): void {
  const pending = records.splice(0, records.length);
  let firstError: unknown;
  let hasError = false;

  for (let index = pending.length - 1; index >= 0; index -= 1) {
    const record = pending[index];
    if (record === undefined) continue;
    try {
      record.dispose();
    } catch (error) {
      if (!hasError) {
        hasError = true;
        firstError = error;
      }
    }
    if (record.isDefault && record.container.parentNode !== null) {
      try {
        record.container.parentNode.removeChild(record.container);
      } catch (error) {
        if (!hasError) {
          hasError = true;
          firstError = error;
        }
      }
    }
  }

  if (hasError) throw firstError;
}
