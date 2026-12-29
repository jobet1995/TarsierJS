// Signal-backed fixture component used by reactive integration tests.
import type { Component } from '@tarsierjs/core';
import type { JSX } from '@tarsierjs/core/jsx-runtime';
import { createSignal } from '@tarsierjs/reactivity';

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
