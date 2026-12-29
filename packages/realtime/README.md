# @tarsier/realtime

> Reactive WebSocket and Server-Sent Events clients for Tarsier.js applications.

**Status:** scaffolding only (Phase 5 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- `realtime/` — `createRealtimeClient` for channel-based WebSocket messaging with reactive
  connection status
- `eventsource/` — `createEventStream` for Server-Sent Events

```ts
import { createEventStream, createRealtimeClient } from '@tarsier/realtime';

// Planned usage — every function currently throws "not implemented".
const live = createRealtimeClient({ url: 'wss://example.com/live', reconnect: true });
live.subscribe('posts', (message) => {
  // update a signal or store from the message payload
  void message;
});

const events = createEventStream({ url: 'https://example.com/events' });
```

## Existing behaviour

| Export                 | Kind     | Current state        |
| ---------------------- | -------- | -------------------- |
| `createRealtimeClient` | function | Placeholder (throws) |
| `createEventStream`    | function | Placeholder (throws) |

`ConnectionStatus`, `RealtimeMessage`, `RealtimeClientOptions`, `RealtimeClient`,
`EventStreamOptions`, and `EventStream` types are exported from the package root.

## Design notes

- Connection status is an `Accessor<ConnectionStatus>` backed by `@tarsier/reactivity`, so UI
  indicators react to reconnects without polling.
- The package is platform-neutral (no `DOM` or Node types); actual WebSocket/EventSource bindings
  will be resolved at runtime or injected once implemented.
- Channel messages are intended to compose with `@tarsier/store` and `@tarsier/data` caches.
- Reconnect backoff, heartbeats, and SSR-safe guards are planned.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/reactivity`
