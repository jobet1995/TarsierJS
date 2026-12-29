// @vitest-environment node

import { onCleanup } from '@tarsierjs/core';
import { jsx, jsxs } from '@tarsierjs/core/jsx-runtime';
import { describe, expect, it } from 'vitest';
import { renderToStream, renderToString } from '../src/index.js';

async function collect(iterable: AsyncIterable<string>): Promise<string[]> {
  const chunks: string[] = [];
  for await (const chunk of iterable) chunks.push(chunk);
  return chunks;
}

describe('renderToStream', () => {
  it('yields HTML chunks as an async iterable', async () => {
    const App = () =>
      jsxs('section', {
        children: [jsx('h1', { children: 'Title' }), jsx('p', { children: 'Body' })],
      });

    const chunks = await collect(renderToStream(App));
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks[0]).toBe('<section>');
    expect(chunks.join('')).toBe(renderToString(App));
    expect(chunks.at(-1)).toBe('</section>');
  });

  it('yields the shell chunk before child content', async () => {
    const App = () => jsx('main', { children: jsx('h1', { children: 'Inside' }) });
    const iterator = renderToStream(App)[Symbol.asyncIterator]();

    const first = await iterator.next();
    expect(first.done).toBe(false);
    expect(first.value).toBe('<main>');

    const rest: string[] = [];
    while (true) {
      const next = await iterator.next();
      if (next.done === true) break;
      rest.push(next.value);
    }
    expect(rest.join('')).toBe('<h1>Inside</h1></main>');
  });

  it('propagates rendering errors to the consumer', async () => {
    const Broken = () => {
      throw new Error('stream render failed');
    };

    await expect(collect(renderToStream(Broken))).rejects.toThrowError('stream render failed');
  });

  it('disposes the root owner when stream consumption finishes', async () => {
    const events: string[] = [];
    const App = () => {
      onCleanup(() => events.push('cleanup'));
      return jsx('div', { children: 'stream' });
    };

    const chunks = await collect(renderToStream(App));
    expect(chunks.join('')).toBe('<div>stream</div>');
    expect(events).toEqual(['cleanup']);
  });
});
