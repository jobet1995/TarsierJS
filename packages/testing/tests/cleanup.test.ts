import { jsx } from '@jobet1995/core/jsx-runtime';
import { onCleanup } from '@jobet1995/core';
import type { AnyComponent, ComponentReturn } from '@jobet1995/core';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '../src/index.js';

function makeTracked(onDispose: () => void): AnyComponent {
  return (): ComponentReturn => {
    onCleanup(onDispose);
    return jsx('p', { children: 'tracked' });
  };
}

afterEach(() => {
  cleanup();
});

describe('cleanup', () => {
  it('unmounts every tree rendered through render', () => {
    let disposeCount = 0;
    const first = render(makeTracked(() => (disposeCount += 1)));
    const second = render(makeTracked(() => (disposeCount += 1)));
    const firstContainer = first.container;
    const secondContainer = second.container;

    cleanup();

    expect(disposeCount).toBe(2);
    expect(firstContainer.textContent).toBe('');
    expect(secondContainer.textContent).toBe('');
    expect(document.body.contains(firstContainer)).toBe(false);
    expect(document.body.contains(secondContainer)).toBe(false);
  });

  it('is safe to call when nothing has been rendered', () => {
    cleanup();
    expect(() => cleanup()).not.toThrow();
  });

  it('unmounts trees in custom containers without removing the containers', () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    render(
      makeTracked(() => undefined),
      { container: host },
    );

    cleanup();

    expect(host.isConnected).toBe(true);
    expect(host.textContent).toBe('');
    host.remove();
  });

  it('can be registered as an afterEach hook', () => {
    const hook: () => void = cleanup;
    const result = render(makeTracked(() => undefined));
    expect(result.container.textContent).toBe('tracked');

    expect(hook).toBe(cleanup);
    expect(() => hook()).not.toThrow();
    expect(result.container.textContent).toBe('');
  });
});
