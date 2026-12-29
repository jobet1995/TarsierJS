import { jsx } from '@jobet1995/core/jsx-runtime';
import type { ComponentReturn } from '@jobet1995/core';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '../src/index.js';

const Greeting = (): ComponentReturn =>
  jsx('section', {
    children: [jsx('h1', { children: 'Hello' }), jsx('p', { children: 'World' })],
  });

const Profile = (): ComponentReturn =>
  jsx('div', {
    children: [
      jsx('h1', { children: 'Ada Lovelace' }),
      jsx('button', { role: 'button', children: 'Follow' }),
      jsx('p', { children: '  Spaced\n  text  ' }),
    ],
  });

afterEach(() => {
  cleanup();
});

describe('render', () => {
  it('mounts a component into a container inside happy-dom', () => {
    const result = render(Greeting);

    expect(result.container).toBeInstanceOf(Element);
    expect(document.body.contains(result.container)).toBe(true);
    expect(result.container.querySelector('h1')?.textContent).toBe('Hello');
    expect(result.container.querySelector('p')?.textContent).toBe('World');
  });

  it('returns the container and an unmount function', () => {
    const result = render(Greeting);
    expect(typeof result.unmount).toBe('function');

    result.unmount();
    expect(result.container.textContent).toBe('');
    expect(result.container.isConnected).toBe(false);
    expect(() => result.unmount()).not.toThrow();
  });

  it('exposes query helpers through screen', () => {
    render(Profile);

    expect(screen.getByText('Ada Lovelace').tagName).toBe('H1');
    expect(screen.getByText(/spaced text/i).tagName).toBe('P');
    expect(screen.queryByText('Missing')).toBeNull();
    expect(screen.getByRole('button').textContent).toBe('Follow');
    expect(screen.queryByRole('dialog')).toBeNull();

    expect(() => screen.getByText('Missing')).toThrowError(/unable to find an element with text/i);
    expect(() => screen.getByRole('dialog')).toThrowError(/unable to find an element with role/i);
  });

  it('uses a fresh container attached to document.body by default', () => {
    const first = render(Greeting);
    const second = render(Greeting);

    expect(first.container).not.toBe(second.container);
    expect(first.container.parentElement).toBe(document.body);
    expect(second.container.parentElement).toBe(document.body);
    expect(screen.getByText('Hello')).toBe(second.container.querySelector('h1'));
  });

  it('supports a custom container without attaching or removing it', () => {
    const host = document.createElement('main');
    document.body.appendChild(host);
    const result = render(Greeting, { container: host });

    expect(result.container).toBe(host);
    expect(host.querySelector('h1')?.textContent).toBe('Hello');

    result.unmount();
    expect(host.isConnected).toBe(true);
    expect(host.textContent).toBe('');
    host.remove();
  });

  it('returns null from query helpers and throws descriptively when nothing is rendered', () => {
    cleanup();

    expect(screen.queryByText('Hello')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
    expect(() => screen.getByText('Hello')).toThrowError(/no active render/i);
    expect(() => screen.getByRole('button')).toThrowError(/no active render/i);
  });
});
