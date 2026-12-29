// Reactive `ref` directive.

/** Callback form of a template ref. */
export type RefCallback<T> = (value: T | null) => void;

/** Object form of a template ref. */
export interface RefObject<T> {
  current: T | null;
}

/** Accepted ref forms. */
export type Ref<T = Element> = RefCallback<T> | RefObject<T>;

/** Assigns `value` to a ref with callback or object semantics. */
export function applyRef<T>(value: T | null, ref: Ref<T>): void {
  if (typeof ref === 'function') {
    ref(value);
    return;
  }
  ref.current = value;
}
