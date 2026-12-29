---
title: Realtime API
---

# `@jobet1995/realtime` API

Reactive WebSocket and Server-Sent Events clients whose connection status is exposed as Tarsier.js
signals.

## Exports

| Export                 | Kind     | Description                                                                |
| ---------------------- | -------- | -------------------------------------------------------------------------- |
| `createRealtimeClient` | function | WebSocket client with JSON channel envelopes, reconnects, reactive status  |
| `createEventStream`    | function | Server-Sent Events client with fetch-based SSE parsing and `Last-Event-ID` |

## Types

- `ConnectionStatus` — `'idle' | 'connecting' | 'open' | 'reconnecting' | 'closed'`.
- `RealtimeClientOptions` — `{ url, protocols?, reconnect? = true, maxRetries? = 5 }`.
- `RealtimeMessage<TData>` — `{ channel: string; data: TData }`.
- `RealtimeClient` — `{ status, connect(), disconnect(), send(channel, data), subscribe(channel, listener) }`.
- `EventStreamOptions` — `{ url, withCredentials? = false }`.
- `EventStream` — `{ status, on(event, listener), close() }`.

## Usage

```ts
import { createEventStream, createRealtimeClient } from '@jobet1995/realtime';

const client = createRealtimeClient({ url: 'wss://example.com/realtime' });
client.status(); // reactive Accessor<ConnectionStatus>
client.subscribe<{ text: string }>('chat', (message) => console.log(message.data));
client.connect();
client.send('chat', { text: 'hello' });
client.disconnect();

const events = createEventStream({ url: 'https://example.com/events' });
const off = events.on<{ count: number }>('tick', (data) => console.log(data.count));
off();
events.close();
```

## Semantics

### `createRealtimeClient`

- Lazy: creating a client opens no socket. `connect()` opens a `WebSocket` from `globalThis` using
  the optional subprotocols and updates `status` (`idle` → `connecting` → `open` → `reconnecting`
  or `closed`).
- Frames are JSON objects with the envelope `{ "channel": string, "data": unknown }`. Incoming
  frames are dispatched only to subscribers of that channel; `send(channel, data)` serializes the
  same envelope. Malformed JSON and frames without a string `channel` are ignored.
- Unexpected disconnects reconnect automatically when `reconnect` is not `false`, with exponential
  backoff from 1 second up to 30 seconds, stopping after `maxRetries` attempts. `disconnect()` is
  manual and prevents reconnection.
- `subscribe(channel, listener)` returns an unsubscribe function. Listener snapshot semantics mean
  unsubscribing during dispatch is safe.

### `createEventStream`

- Lazy: the stream stays `idle` until the first `on()` subscription, making creation SSR-safe.
  `close()` stops the stream and sets `status` to `closed`.
- Uses `globalThis.EventSource` when available; otherwise falls back to a fetch-based SSE parser
  supporting `text/event-stream` frames, multi-line `data`, comments, `id`, `retry`, and CRLF/LF line
  endings. Reconnects use `Last-Event-ID` and `withCredentials` maps to fetch `credentials: 'include'`.
- `on(event, listener)` returns an unsubscribe function; multiple listeners for the same event are
  supported, and failures trigger reconnection with capped backoff.
- `status` is a reactive `Accessor<ConnectionStatus>` tracking `idle`, `connecting`, `open`,
  `reconnecting`, and `closed`.

Both clients resolve `WebSocket`, `EventSource`, `fetch`, `TextDecoder`, `AbortController`, and timers
from `globalThis`; polyfill or stub these globals in non-browser tests and runtimes.

## See also

- [Reactivity API](/api/reactivity)
- [Ecosystem modules](/advanced/ecosystem)
