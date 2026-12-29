# @jobet1995/realtime

> Reactive WebSocket and Server-Sent Events clients built on Tarsier.js signals.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export                 | Description                                                                   |
| ---------------------- | ----------------------------------------------------------------------------- |
| `createRealtimeClient` | WebSocket client with JSON channel envelopes, reactive status, and reconnects |
| `createEventStream`    | Server-Sent Events client with a fetch-based SSE parser and `Last-Event-ID`   |

Types: `RealtimeClient`, `RealtimeClientOptions`, `RealtimeMessage`, `ConnectionStatus`,
`EventStream`, `EventStreamOptions`.

## Usage

```ts
import { createEventStream, createRealtimeClient } from '@jobet1995/realtime';

const client = createRealtimeClient({ url: 'wss://example.com/realtime' });
client.status(); // Accessor<'idle' | 'connecting' | 'open' | 'reconnecting' | 'closed'>
client.subscribe<{ text: string }>('chat', (message) => console.log(message.data));
client.connect();
client.send('chat', { text: 'hello' });
client.disconnect();

const events = createEventStream({ url: 'https://example.com/events' });
const off = events.on<{ count: number }>('tick', (data) => console.log(data.count));
off();
events.close();
```

## Behaviour

- **WebSocket client:** lazy — no connection is opened until `connect()`, making creation
  SSR-safe. Incoming JSON frames are expected to have the shape `{ channel, data }`; `send()`
  emits the same envelope. Reconnects automatically after unexpected disconnects with exponential
  backoff (1s base, capped at 30s), up to `maxRetries` (default 5); set `reconnect: false` to
  disable. `status` is a reactive `Accessor<ConnectionStatus>`.
- **Event stream:** stays `idle` until the first `on()` subscription. Uses a global
  `EventSource` when available, otherwise a fetch-based SSE parser supporting multi-line `data`,
  comments, `id`, `retry`, and CRLF/LF line endings, with reconnects and the `Last-Event-ID`
  header. `close()` stops the stream and sets status to `closed`.
- Uses `WebSocket`/`EventSource`/`fetch` from `globalThis`; inject or polyfill globals in tests and
  non-browser runtimes. Browser-specific pieces are isolated so the package stays import-safe in
  Node/SSR.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@jobet1995/reactivity`
