// @vitest-environment happy-dom
import { jsx } from '@tarsierjs/core/jsx-runtime';
import { createSignal } from '@tarsierjs/reactivity';
import { mount } from '@tarsierjs/runtime-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Presence } from '../src/index.js';
import type { PresenceProps, TransitionName } from '../src/index.js';

const containers: HTMLElement[] = [];

function createContainer(): HTMLElement {
  const container = document.createElement('div');
  document.body.appendChild(container);
  containers.push(container);
  return container;
}

afterEach(() => {
  for (const container of containers) container.remove();
  containers.length = 0;
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mountPresence(
  container: HTMLElement,
  initialWhen: boolean,
  options?: {
    readonly transition?: TransitionName;
    readonly durationMs?: number;
    readonly respectReducedMotion?: boolean;
  },
) {
  const [when, setWhen] = createSignal(initialWhen);
  const props = (): PresenceProps => ({
    when: when(),
    transition: options?.transition ?? 'fade',
    ...(options?.durationMs === undefined ? {} : { durationMs: options.durationMs }),
    ...(options?.respectReducedMotion === undefined
      ? {}
      : { respectReducedMotion: options.respectReducedMotion }),
    children: jsx('p', { children: 'Saved.' }),
  });
  function App() {
    return jsx(Presence, props());
  }
  const handle = mount(App, container);
  return { when, setWhen, handle };
}

describe('Presence', () => {
  it('mounts children immediately when when is true', () => {
    const container = createContainer();
    const { handle } = mountPresence(container, true, { transition: 'fade' });
    const paragraph = container.querySelector('p');
    expect(paragraph?.textContent).toBe('Saved.');
    expect(container.textContent).toBe('Saved.');
    handle.unmount();
    expect(container.innerHTML).toBe('');
  });

  it('keeps children mounted until the leave transition completes', () => {
    vi.useFakeTimers();
    const container = createContainer();
    const { setWhen, handle } = mountPresence(container, true, { durationMs: 300 });
    const paragraph = container.querySelector('p');
    expect(paragraph).not.toBeNull();

    setWhen(false);
    expect(container.querySelector('p')).toBe(paragraph);
    expect(paragraph?.className).toContain('tarsier-presence-leave');

    vi.advanceTimersByTime(299);
    expect(container.querySelector('p')).toBe(paragraph);

    vi.advanceTimersByTime(1);
    expect(container.querySelector('p')).toBeNull();
    expect(container.textContent).toBe('');

    setWhen(true);
    const next = container.querySelector('p');
    expect(next).not.toBeNull();
    expect(next).not.toBe(paragraph);
    expect(next?.textContent).toBe('Saved.');

    handle.unmount();
    expect(container.innerHTML).toBe('');
  });

  it('applies enter/leave preset transitions and duration', () => {
    vi.useFakeTimers();
    const container = createContainer();
    const { setWhen, handle } = mountPresence(container, true, {
      transition: 'slide-up',
      durationMs: 250,
    });

    const paragraph = container.querySelector('p');
    expect(paragraph).not.toBeNull();
    const element = paragraph as HTMLElement;
    expect(element.className).toContain('tarsier-presence');
    expect(element.className).toContain('tarsier-presence-slide-up');
    expect(element.className).toContain('tarsier-presence-enter');
    expect(element.getAttribute('data-transition')).toBe('slide-up');
    expect(element.getAttribute('data-state')).toBe('entering');
    expect(element.getAttribute('style')).toContain('250ms');
    expect(element.style.transitionDuration).toBe('250ms');

    vi.advanceTimersByTime(250);
    expect(element.classList.contains('tarsier-presence-entered')).toBe(true);
    expect(element.classList.contains('tarsier-presence-enter')).toBe(false);
    expect(element.getAttribute('data-state')).toBe('entered');

    setWhen(false);
    expect(element.className).toContain('tarsier-presence-leave');
    expect(element.className).toContain('tarsier-presence-slide-up');
    expect(element.getAttribute('data-state')).toBe('leaving');
    expect(element.getAttribute('style')).toContain('250ms');

    vi.advanceTimersByTime(250);
    expect(container.querySelector('p')).toBeNull();
    handle.unmount();
  });

  it('uses the fade preset and default duration when omitted', () => {
    const container = createContainer();
    const { handle } = mountPresence(container, true);
    const paragraph = container.querySelector('p');
    expect(paragraph?.className).toContain('tarsier-presence-fade');
    expect(paragraph?.getAttribute('data-transition')).toBe('fade');
    expect((paragraph as HTMLElement).style.transitionDuration).toBe('300ms');
    handle.unmount();
  });

  it('skips transitions when the user prefers reduced motion', () => {
    vi.useFakeTimers();
    const addEventListener = vi.fn();
    const removeEventListener = vi.fn();
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        matches: true,
        addEventListener,
        removeEventListener,
      })),
    );
    const container = createContainer();
    const { setWhen, handle } = mountPresence(container, true, {
      transition: 'fade',
      durationMs: 500,
    });
    const paragraph = container.querySelector('p');
    expect(paragraph).not.toBeNull();
    expect(paragraph?.className).not.toContain('tarsier-presence-fade');
    expect(paragraph?.className).not.toContain('enter');
    expect(paragraph?.getAttribute('data-state')).toBe('entered');
    expect((paragraph as HTMLElement).getAttribute('style') ?? '').not.toContain('500ms');

    setWhen(false);
    expect(container.querySelector('p')).toBeNull();

    handle.unmount();
    expect(removeEventListener).toHaveBeenCalledTimes(1);
  });

  it('removes children immediately when transition is none', () => {
    vi.useFakeTimers();
    const container = createContainer();
    const { setWhen, handle } = mountPresence(container, true, {
      transition: 'none',
      durationMs: 1000,
    });
    const paragraph = container.querySelector('p');
    expect(paragraph).not.toBeNull();
    expect(paragraph?.className).not.toContain('tarsier-presence-none');

    setWhen(false);
    expect(container.querySelector('p')).toBeNull();
    vi.advanceTimersByTime(1000);
    expect(container.textContent).toBe('');
    handle.unmount();
  });

  it('cleans up leave timers on unmount', () => {
    vi.useFakeTimers();
    const container = createContainer();
    const { setWhen, handle } = mountPresence(container, true, {
      transition: 'fade',
      durationMs: 400,
    });
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');
    setWhen(false);
    expect(container.querySelector('p')).not.toBeNull();
    handle.unmount();
    expect(container.innerHTML).toBe('');
    expect(clearTimeoutSpy).toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(container.innerHTML).toBe('');
  });
});
