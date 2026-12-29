// Signal-backed fixture component used by reactive integration tests.
import type { Component } from '@jobet1995/core';
import type { JSX } from '@jobet1995/core/jsx-runtime';
import { createSignal } from '@jobet1995/reactivity';

export function createReactiveCounter(): Component {
  const [count, setCount] = createSignal(0);

  return function ReactiveCounter(): JSX.Element {
    return (
      <div class="counter-widget">
        <button type="button" onClick={() => setCount((value) => value + 1)}>
          Increment
        </button>
        <output data-testid="count">{count()}</output>
        <span data-testid="static">unaffected</span>
      </div>
    );
  };
}
