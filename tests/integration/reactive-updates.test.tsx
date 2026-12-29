import type { JSX } from '@tarsierjs/core/jsx-runtime';
import { batch, createSignal } from '@tarsierjs/reactivity';
import { mount } from '@tarsierjs/runtime-dom';
import { describe, expect, it } from 'vitest';
import { createReactiveCounter } from '../fixtures/reactive-component';

describe('reactive updates (integration)', () => {
  it('re-renders a dynamic text node when a signal changes', () => {
    const container = document.createElement('div');
    const handle = mount(createReactiveCounter(), container);
    const output = container.querySelector('output');
    const button = container.querySelector('button');

    expect(output?.textContent).toBe('0');
    button?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(container.querySelector('output')).toBe(output);
    expect(output?.textContent).toBe('1');
    button?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(output?.textContent).toBe('2');

    handle.unmount();
  });

  it('does not re-render unaffected sibling nodes', () => {
    const container = document.createElement('div');
    const handle = mount(createReactiveCounter(), container);
    const button = container.querySelector('button');
    const staticSibling = container.querySelector('[data-testid="static"]');

    expect(staticSibling?.textContent).toBe('unaffected');
    button?.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(container.querySelector('[data-testid="static"]')).toBe(staticSibling);
    expect(container.querySelector('[data-testid="count"]')?.textContent).toBe('1');

    handle.unmount();
  });

  it('batches multiple writes into a single DOM update', () => {
    const container = document.createElement('div');
    const [first, setFirst] = createSignal(0);
    const [second, setSecond] = createSignal(0);
    let renders = 0;

    function Combined(): JSX.Element {
      renders += 1;
      return (
        <div>
          <output data-testid="combined">
            {first()}-{second()}
          </output>
          <button
            type="button"
            onClick={() => {
              batch(() => {
                setFirst(1);
                setSecond(2);
              });
            }}
          >
            Apply
          </button>
        </div>
      );
    }

    const handle = mount(Combined, container);
    const output = container.querySelector('output');
    expect(renders).toBe(1);
    expect(output?.textContent).toBe('0-0');

    container.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(renders).toBe(2);
    expect(container.querySelector('output')).toBe(output);
    expect(output?.textContent).toBe('1-2');

    handle.unmount();
  });

  it('stops updating DOM after unmount', () => {
    const container = document.createElement('div');
    const [value, setValue] = createSignal('before');
    let renders = 0;
    function Value(): JSX.Element {
      renders += 1;
      return <span>{value()}</span>;
    }

    const handle = mount(Value, container);
    expect(container.textContent).toBe('before');
    handle.unmount();
    const rendersAtUnmount = renders;
    setValue('after');
    expect(renders).toBe(rendersAtUnmount);
    expect(container.innerHTML).toBe('');
  });
});
