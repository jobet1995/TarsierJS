import { Fragment, type JSX } from '@jobet1995/core/jsx-runtime';
import { createRenderer, mount } from '@jobet1995/runtime-dom';
import { describe, expect, it } from 'vitest';
import { Greeting } from '../fixtures/basic-component';

function Badge(props: { readonly label: string }): JSX.Element {
  return <span class="badge">{props.label}</span>;
}

function Page(): JSX.Element {
  return (
    <>
      <Greeting name="Tarsier" />
      <Badge label="nested" />
    </>
  );
}

describe('component rendering (integration)', () => {
  it('renders static JSX into a happy-dom container', () => {
    const container = document.createElement('div');
    const handle = mount(Greeting, container);

    expect(container.querySelector('section')?.className).toBe('greeting');
    expect(container.querySelector('h1')?.textContent).toBe('Hello, Tarsier!');
    expect(container.querySelector('p')?.textContent).toBe(
      'Static JSX fixture. Rendering requires the Phase 1 runtime.',
    );

    handle.unmount();
    expect(container.innerHTML).toBe('');
  });

  it('renders nested components and fragments', () => {
    const container = document.createElement('div');
    const handle = mount(Page, container);

    expect(container.querySelector('section.greeting')).not.toBeNull();
    expect(container.querySelector('span.badge')?.textContent).toBe('nested');
    expect(container.textContent).toBe(
      'Hello, Tarsier!Static JSX fixture. Rendering requires the Phase 1 runtime.nested',
    );

    handle.unmount();
  });

  it('mounts through the renderer adapter with createRenderer', () => {
    const container = document.createElement('div');
    const renderer = createRenderer();
    const handle = renderer.mount(Greeting, container);

    expect(container.querySelector('section')).not.toBeNull();
    handle.unmount();
    expect(container.innerHTML).toBe('');
  });

  it('supports fragments passed as a component return value', () => {
    const container = document.createElement('div');
    const FragmentComponent = (): JSX.Element => (
      <Fragment>
        <span>one</span>
        <span>two</span>
      </Fragment>
    );
    const handle = mount(FragmentComponent, container);

    expect(Array.from(container.querySelectorAll('span')).map((node) => node.textContent)).toEqual([
      'one',
      'two',
    ]);
    handle.unmount();
  });
});
