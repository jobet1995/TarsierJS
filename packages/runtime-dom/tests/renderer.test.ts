import { createApp, createContext, onCleanup, onMount, useContext } from '@jobet1995/core';
import { Fragment, jsx, jsxs } from '@jobet1995/core/jsx-runtime';
import { batch, createSignal } from '@jobet1995/reactivity';
import { describe, expect, it, vi } from 'vitest';
import { createRenderer, insert, mount, unmount } from '../src/index.js';

function text(value: string) {
  return { children: value };
}

describe('renderer', () => {
  it('mounts a component tree directly into a DOM container', () => {
    const container = document.createElement('div');
    const Greeting = () =>
      jsxs('section', {
        class: 'greeting',
        'data-testid': 'greeting',
        children: [jsx('h1', text('Hello, Tarsier!')), jsx('p', text('Static JSX fixture.'))],
      });

    const handle = mount(Greeting, container);

    expect(container.querySelector('section')?.className).toBe('greeting');
    expect(container.querySelector('h1')?.textContent).toBe('Hello, Tarsier!');
    expect(container.innerHTML).toBe(
      '<section class="greeting" data-testid="greeting"><h1>Hello, Tarsier!</h1><p>Static JSX fixture.</p></section>',
    );

    handle.unmount();
    expect(container.innerHTML).toBe('');
  });

  it('renders nested components and fragments in order', () => {
    const container = document.createElement('div');
    const Child = (props: { name: string }) => jsx('strong', text(`Hello ${props.name}`));
    const Parent = () =>
      jsx(Fragment, {
        children: [
          jsx('h1', text('Title')),
          jsx(Child, { name: 'Tarsier' }),
          jsx('p', text('after')),
        ],
      });

    const handle = mount(Parent, container);

    expect(container.textContent).toBe('TitleHello Tarsierafter');
    expect(container.querySelector('strong')?.textContent).toBe('Hello Tarsier');
    handle.unmount();
    expect(container.innerHTML).toBe('');
  });

  it('updates only the DOM nodes affected by a reactive change', () => {
    const container = document.createElement('div');
    const [count, setCount] = createSignal(0);
    const Counter = () =>
      jsxs('div', {
        children: [
          jsx('output', text(`Count: ${count()}`)),
          jsx('span', { children: 'unaffected' }),
        ],
      });

    const handle = mount(Counter, container);
    const output = container.querySelector('output');
    const span = container.querySelector('span');

    expect(output?.textContent).toBe('Count: 0');
    setCount(1);
    expect(container.querySelector('output')).toBe(output);
    expect(container.querySelector('span')).toBe(span);
    expect(output?.textContent).toBe('Count: 1');
    expect(span?.textContent).toBe('unaffected');

    handle.unmount();
  });

  it('batches multiple writes into a single component update', () => {
    const container = document.createElement('div');
    const [first, setFirst] = createSignal(0);
    const [second, setSecond] = createSignal(0);
    let renders = 0;
    const Combined = () => {
      renders += 1;
      return jsx('div', text(`${first()}-${second()}`));
    };

    const handle = mount(Combined, container);
    expect(renders).toBe(1);
    batch(() => {
      setFirst(1);
      setSecond(2);
    });
    expect(renders).toBe(2);
    expect(container.textContent).toBe('1-2');
    handle.unmount();
  });

  it('handles events, class/style updates, and event listener disposal', () => {
    const container = document.createElement('div');
    const [active, setActive] = createSignal(false);
    const [count, setCount] = createSignal(0);
    let clicks = 0;
    const Button = () =>
      jsx('button', {
        class: { active: active() },
        style: { fontWeight: 600 },
        type: 'button',
        disabled: false,
        onClick: () => {
          clicks += 1;
          setActive(true);
          setCount((value) => value + 1);
        },
        children: count(),
      });

    const handle = mount(Button, container);
    const button = container.querySelector('button');
    expect(button?.hasAttribute('class')).toBe(false);
    expect(button?.style.fontWeight).toBe('600');

    button?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(button?.textContent).toBe('1');
    expect(button?.classList.contains('active')).toBe(true);
    expect(container.querySelector('button')).toBe(button);
    expect(clicks).toBe(1);

    handle.unmount();
    button?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(clicks).toBe(1);
    expect(container.innerHTML).toBe('');
  });

  it('assigns refs on mount and clears them on unmount', () => {
    const container = document.createElement('div');
    const objectRef: { current: Element | null } = { current: null };
    const callback = vi.fn();
    const RefComponent = () =>
      jsxs(Fragment, {
        children: [
          jsx('input', { ref: objectRef }),
          jsx('button', { ref: callback, children: 'ok' }),
        ],
      });

    const handle = mount(RefComponent, container);
    expect(objectRef.current).toBe(container.querySelector('input'));
    expect(callback).toHaveBeenLastCalledWith(container.querySelector('button'));

    handle.unmount();
    expect(objectRef.current).toBeNull();
    expect(callback).toHaveBeenLastCalledWith(null);
  });

  it('provides context through Provider and updates consumers on value changes', () => {
    const container = document.createElement('div');
    const Theme = createContext('light');
    const Consumer = () => {
      const theme = useContext(Theme);
      return jsx('span', { children: theme });
    };
    const [theme, setTheme] = createSignal('dark');
    const App = () =>
      jsxs(Fragment, {
        children: [
          jsx(Theme.Provider, { value: theme(), children: jsx(Consumer, {}) }),
          jsx('button', {
            onClick: () => setTheme((value) => (value === 'dark' ? 'light' : 'dark')),
            children: 'Toggle',
          }),
        ],
      });

    const handle = mount(App, container);
    expect(container.querySelector('span')?.textContent).toBe('dark');

    container.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(container.querySelector('span')?.textContent).toBe('light');
    handle.unmount();
  });

  it('runs onMount after DOM insertion and onCleanup before re-render and unmount', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const [value, setValue] = createSignal(0);
    const events: string[] = [];
    const Lifecycle = () => {
      const current = value();
      events.push(`render:${current}`);
      onMount(() => {
        events.push(`mount:${container.querySelector('div')?.textContent ?? 'missing'}`);
      });
      onCleanup(() => {
        events.push(`cleanup:${current}`);
      });
      return jsx('div', { id: 'lifecycle', children: current });
    };

    const handle = mount(Lifecycle, container);
    expect(events).toEqual(['render:0', 'mount:0']);

    setValue(1);
    expect(container.querySelector('#lifecycle')?.textContent).toBe('1');
    expect(events).toEqual(['render:0', 'mount:0', 'cleanup:0', 'render:1']);

    handle.unmount();
    expect(container.innerHTML).toBe('');
    expect(events).toEqual(['render:0', 'mount:0', 'cleanup:0', 'render:1', 'cleanup:1']);
    container.remove();
  });

  it('updates compiler-style dynamic thunks without re-rendering the component', () => {
    const container = document.createElement('div');
    let renders = 0;
    const CompilerStyle = () => {
      renders += 1;
      const [count, setCount] = createSignal(0);
      return jsx('div', {
        class: () => (count() > 0 ? 'positive' : 'zero'),
        children: [
          jsx('button', {
            type: 'button',
            onClick: () => setCount((value) => value + 1),
            children: 'Increment',
          }),
          jsx('output', { children: () => count() }),
        ],
      });
    };

    const handle = mount(CompilerStyle, container);
    const output = container.querySelector('output');
    const div = container.querySelector('div');

    expect(renders).toBe(1);
    expect(output?.textContent).toBe('0');
    expect(div?.className).toBe('zero');

    container.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(renders).toBe(1);
    expect(container.querySelector('output')).toBe(output);
    expect(output?.textContent).toBe('1');
    expect(div?.className).toBe('positive');

    handle.unmount();
    expect(container.innerHTML).toBe('');
  });

  it('creates the browser renderer adapter consumed by createApp', () => {
    const container = document.createElement('div');
    const App = () => jsx('h1', text('app'));
    const app = createApp(App, { renderer: createRenderer(), container });

    app.mount();
    expect(container.querySelector('h1')?.textContent).toBe('app');
    app.unmount();
    expect(container.innerHTML).toBe('');
  });

  it('unmounts trees by container and makes unmount idempotent', () => {
    const container = document.createElement('div');
    const handle = mount(() => jsx('div', text('mounted')), container);

    expect(container.textContent).toBe('mounted');
    unmount(container);
    unmount(container);
    expect(container.innerHTML).toBe('');
    handle.unmount();
  });

  it('inserts nodes relative to an anchor node', () => {
    const container = document.createElement('div');
    const child = document.createTextNode('child');
    const anchor = document.createTextNode('anchor');
    container.appendChild(anchor);

    insert(container, child, anchor);
    expect(Array.from(container.childNodes).map((node) => node.textContent)).toEqual([
      'child',
      'anchor',
    ]);
  });
});
