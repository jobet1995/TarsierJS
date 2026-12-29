// Public entry point for @tarsier/realtime.
//
// Phase 5 priority: implement reactive WebSocket and Server-Sent Events
// clients. Every runtime export below is a placeholder that throws a
// "not implemented" error.
export { createRealtimeClient } from './realtime/create-realtime-client.js';
export { createEventStream } from './eventsource/create-event-stream.js';
export type * from './types/index.js';
