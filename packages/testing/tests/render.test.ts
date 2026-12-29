import { describe, expect, it } from 'vitest';
import { render, screen } from '../src/index.js';

describe('render', () => {
  it.todo('mounts a component into a container inside happy-dom');
  it.todo('returns the container and an unmount function');
  it.todo('exposes query helpers through screen');
  it.todo('uses a fresh container attached to document.body by default');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => render(() => null)).toThrowError(/render\(\) is not implemented/i);
    expect(() => screen.getByText('hello')).toThrowError(
      /screen\.getByText\(\) is not implemented/i,
    );
    expect(() => screen.queryByRole('button')).toThrowError(
      /screen\.queryByRole\(\) is not implemented/i,
    );
  });
});
