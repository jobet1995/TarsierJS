// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createEventStream, createRealtimeClient } from '../src/index.js';

describe('realtime', () => {
  it.todo('connects and disconnects websocket clients with reactive status');
  it.todo('sends JSON messages per channel and dispatches messages to subscribers');
  it.todo('reconnects with backoff up to the configured retry limit');
  it.todo('unsubscribes listeners without affecting other channel subscribers');
  it.todo('parses server-sent events including multi-line data and Last-Event-ID');
  it.todo('closes event streams and updates reactive status');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => createRealtimeClient({ url: 'wss://example.com/live' })).toThrowError(
      /createRealtimeClient\(\) is not implemented/i,
    );
    expect(() => createEventStream({ url: 'https://example.com/events' })).toThrowError(
      /createEventStream\(\) is not implemented/i,
    );
  });
});
