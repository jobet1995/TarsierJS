// Named reactive store backed by @tarsierjs/reactivity signals.
import { createSignal } from '@tarsierjs/reactivity';
import type { Store, StoreOptions } from './store-types.js';

interface Subscription<TState extends object> {
  readonly listener: (state: TState) => void;
}

function shallowEqual<TState extends object>(left: TState, right: TState): boolean {
  const leftKeys = Object.keys(left) as (keyof TState)[];
  const rightKeys = Object.keys(right) as (keyof TState)[];
  if (leftKeys.length !== rightKeys.length) return false;
  for (const key of leftKeys) {
    if (!Object.prototype.hasOwnProperty.call(right, key)) return false;
    if (!Object.is(left[key], right[key])) return false;
  }
  return true;
}

/**
 * Creates a named reactive store.
 *
 * State lives in a signal local to this store instance, so separate stores
 * (including per-request stores during server rendering) never share state.
 * `setState` merges patches immutably and only notifies when a value actually
 * changes.
 */
export function createStore<TState extends object>(options: StoreOptions<TState>): Store<TState> {
  const name = options.name;
  const initialSnapshot: TState = { ...options.initialState };
  const [state, setStateSignal] = createSignal<TState>(
    { ...initialSnapshot },
    {
      name: `store.${name}`,
    },
  );
  const subscriptions = new Set<Subscription<TState>>();

  function notify(nextState: TState): void {
    let firstError: unknown;
    let hasError = false;
    for (const subscription of [...subscriptions]) {
      if (!subscriptions.has(subscription)) continue;
      try {
        subscription.listener(nextState);
      } catch (error) {
        if (!hasError) {
          hasError = true;
          firstError = error;
        }
      }
    }
    if (hasError) throw firstError;
  }

  function replaceIfChanged(nextState: TState): void {
    if (shallowEqual(state(), nextState)) return;
    setStateSignal(nextState);
    notify(nextState);
  }

  return {
    name,

    state,

    setState(patch: Partial<TState>): void {
      if (patch === null || typeof patch !== 'object') return;
      const current = state();
      const keys = Object.keys(patch) as (keyof TState)[];
      if (keys.length === 0) return;

      let changed = false;
      for (const key of keys) {
        if (!Object.is(current[key], patch[key])) {
          changed = true;
          break;
        }
      }
      if (!changed) return;

      const nextState = { ...current, ...patch } as TState;
      setStateSignal(nextState);
      notify(nextState);
    },

    reset(): void {
      replaceIfChanged({ ...initialSnapshot });
    },

    subscribe(listener: (state: TState) => void): () => void {
      const subscription: Subscription<TState> = { listener };
      subscriptions.add(subscription);
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        subscriptions.delete(subscription);
      };
    },
  };
}
