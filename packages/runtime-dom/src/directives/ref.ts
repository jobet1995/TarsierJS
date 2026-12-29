// Reactive `ref` directive placeholder.

/** Callback form of a template ref. */
export type RefCallback<T> = (value: T | null) => void;

/** Object form of a template ref. */
export interface RefObject<T> {
  current: T | null;
}

/** Accepted ref forms. */
export type Ref<T = Element> = RefCallback<T> | RefObject<T>;

/**
 * Assigns `value` to a ref and returns nothing. Disposal is handled by the
 * binding that owns the element.
 *
 * @throws Error until the Phase 1 renderer is implemented.
 */
export function applyRef<T>(value: T | null, ref: Ref<T>): void {
  void value;
  void ref;
  throw new Error('@tarsier/runtime-dom: the ref directive is not implemented yet.');
}
