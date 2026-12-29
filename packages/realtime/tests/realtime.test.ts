// @vitest-environment node
import { createEffect, createRoot } from '@jobet1995/reactivity';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createEventStream,
  createRealtimeClient,
  type ConnectionStatus,
  type RealtimeMessage,
} from '../src/index.js';

class FakeWebSocket {
  static instances: FakeWebSocket[] = [];

  readonly url: string;
  readonly protocols: readonly string[] | undefined;
  readyState = 0;
  sent: string[] = [];
  closed = false;
  onopen: ((event?: unknown) => void) | null = null;
  onmessage: ((event: { data?: unknown }) => void) | null = null;
  onclose: ((event?: unknown) => void) | null = null;
  onerror: ((event?: unknown) => void) | null = null;

  constructor(url: string, protocols?: readonly string[]) {
    this.url = url;
    this.protocols = protocols;
    FakeWebSocket.instances.push(this);
  }

  send(data: string): void {
    this.sent.push(data);
  }

  close(): void {
    this.closed = true;
    this.readyState = 3;
  }

  open(): void {
    this.readyState = 1;
    this.onopen?.();
  }

  message(payload: unknown): void {
    const data = typeof payload === 'string' ? payload : JSON.stringify(payload);
    this.onmessage?.({ data });
  }

  serverClose(): void {
    this.readyState = 3;
    this.onclose?.();
  }

  serverError(): void {
    this.onerror?.({ type: 'error' });
  }
}

interface PushResult {
  readonly done: boolean;
  readonly value?: unknown;
}

class PushReader {
  private readonly queue: PushResult[] = [];
  private readonly waiters: Array<(result: PushResult) => void> = [];
  private closed = false;

  push(value: unknown): void {
    if (this.closed) return;
    const waiter = this.waiters.shift();
    if (waiter !== undefined) {
      waiter({ done: false, value });
    } else {
      this.queue.push({ done: false, value });
    }
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    const waiter = this.waiters.shift();
    if (waiter !== undefined) {
      waiter({ done: true });
      return;
    }
    this.queue.push({ done: true });
  }

  read(): Promise<PushResult> {
    const queued = this.queue.shift();
    if (queued !== undefined) return Promise.resolve(queued);
    if (this.closed) return Promise.resolve({ done: true });
    return new Promise((resolve) => {
      this.waiters.push(resolve);
    });
  }

  releaseLock(): void {}
}

interface RecordedRequest {
  readonly url: string;
  readonly init:
    | {
        readonly method?: string;
        readonly headers?: Record<string, string>;
        readonly credentials?: string;
        readonly signal?: unknown;
      }
    | undefined;
  readonly reader: PushReader;
}

function createFetchMock() {
  const requests: RecordedRequest[] = [];
  const fetchMock = vi.fn((url: string, init?: RecordedRequest['init']) => {
    const reader = new PushReader();
    requests.push({ url, init, reader });
    return Promise.resolve({
      ok: true,
      status: 200,
      body: { getReader: () => reader },
    });
  });
  return { fetchMock, requests };
}

class FakeEventSource {
  static instances: FakeEventSource[] = [];

  readonly url: string;
  readonly options: { readonly withCredentials?: boolean } | undefined;
  readyState = 0;
  closed = false;
  onopen: ((event?: unknown) => void) | null = null;
  onmessage: ((event: { data?: unknown; lastEventId?: string }) => void) | null = null;
  onerror: ((event?: unknown) => void) | null = null;
  private readonly listeners = new Map<string, Set<(event: unknown) => void>>();

  constructor(url: string, options?: { readonly withCredentials?: boolean }) {
    this.url = url;
    this.options = options;
    FakeEventSource.instances.push(this);
  }

  addEventListener(type: string, listener: (event: unknown) => void): void {
    let set = this.listeners.get(type);
    if (set === undefined) {
      set = new Set();
      this.listeners.set(type, set);
    }
    set.add(listener);
  }

  removeEventListener(type: string, listener: (event: unknown) => void): void {
    this.listeners.get(type)?.delete(listener);
  }

  close(): void {
    this.closed = true;
    this.readyState = 2;
  }

  open(): void {
    this.readyState = 1;
    this.onopen?.();
    for (const listener of this.listeners.get('open') ?? []) listener({});
  }

  emitMessage(data: string, lastEventId = ''): void {
    this.readyState = 1;
    const event = { data, lastEventId };
    this.onmessage?.(event);
    for (const listener of this.listeners.get('message') ?? []) listener(event);
  }

  emitError(): void {
    const event = { type: 'error' };
    this.onerror?.(event);
    for (const listener of this.listeners.get('error') ?? []) listener(event);
  }
}

async function flushMicrotasks(rounds = 12): Promise<void> {
  for (let index = 0; index < rounds; index += 1) {
    await Promise.resolve();
  }
}

function stubFetchAndNoEventSource() {
  const mock = createFetchMock();
  vi.stubGlobal('fetch', mock.fetchMock);
  vi.stubGlobal('EventSource', undefined);
  return mock;
}

describe('realtime', () => {
  beforeEach(() => {
    FakeWebSocket.instances = [];
    FakeEventSource.instances = [];
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('connects and disconnects websocket clients with reactive status', () => {
    vi.stubGlobal('WebSocket', FakeWebSocket);
    const client = createRealtimeClient({
      url: 'wss://example.com/live',
      protocols: ['chat', 'json'],
    });

    expect(client.status()).toBe('idle');
    expect(FakeWebSocket.instances).toHaveLength(0);

    let disposeRoot!: () => void;
    const seen: ConnectionStatus[] = [];
    createRoot((dispose) => {
      disposeRoot = dispose;
      createEffect(() => {
        seen.push(client.status());
      });
    });
    expect(seen).toEqual(['idle']);

    client.connect();
    expect(client.status()).toBe('connecting');
    expect(seen).toEqual(['idle', 'connecting']);
    expect(FakeWebSocket.instances).toHaveLength(1);
    const socket = FakeWebSocket.instances[0];
    expect(socket?.url).toBe('wss://example.com/live');
    expect(socket?.protocols).toEqual(['chat', 'json']);

    client.connect();
    expect(FakeWebSocket.instances).toHaveLength(1);

    socket?.open();
    expect(client.status()).toBe('open');
    expect(seen).toEqual(['idle', 'connecting', 'open']);

    client.disconnect();
    expect(socket?.closed).toBe(true);
    expect(client.status()).toBe('closed');
    expect(seen).toEqual(['idle', 'connecting', 'open', 'closed']);

    client.disconnect();
    expect(FakeWebSocket.instances).toHaveLength(1);
    disposeRoot();
  });

  it('sends JSON messages per channel and dispatches messages to subscribers', () => {
    vi.stubGlobal('WebSocket', FakeWebSocket);
    const client = createRealtimeClient({ url: 'wss://example.com/live' });
    client.connect();
    const socket = FakeWebSocket.instances[0];
    socket?.open();

    const received: Array<RealtimeMessage<{ id: number }>> = [];
    client.subscribe<{ id: number }>('posts', (message) => {
      received.push(message);
    });

    client.send('posts', { action: 'create', id: 7 });
    expect(socket?.sent).toEqual([
      JSON.stringify({ channel: 'posts', data: { action: 'create', id: 7 } }),
    ]);

    socket?.message({ channel: 'posts', data: { id: 7 } });
    expect(received).toEqual([{ channel: 'posts', data: { id: 7 } }]);

    socket?.message({ channel: 'other', data: { id: 8 } });
    socket?.message('not json');
    socket?.message({ data: 'missing channel' });
    expect(received).toHaveLength(1);
  });

  it('reconnects with backoff up to the configured retry limit', () => {
    vi.useFakeTimers();
    vi.stubGlobal('WebSocket', FakeWebSocket);
    const client = createRealtimeClient({
      url: 'wss://example.com/live',
      reconnect: true,
      maxRetries: 2,
    });

    client.connect();
    expect(FakeWebSocket.instances).toHaveLength(1);

    FakeWebSocket.instances[0]?.serverClose();
    expect(client.status()).toBe('reconnecting');

    vi.advanceTimersByTime(999);
    expect(FakeWebSocket.instances).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(FakeWebSocket.instances).toHaveLength(2);
    expect(client.status()).toBe('reconnecting');

    FakeWebSocket.instances[1]?.serverError();
    expect(client.status()).toBe('reconnecting');
    vi.advanceTimersByTime(1999);
    expect(FakeWebSocket.instances).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(FakeWebSocket.instances).toHaveLength(3);

    FakeWebSocket.instances[2]?.serverClose();
    expect(client.status()).toBe('closed');
    vi.advanceTimersByTime(60000);
    expect(FakeWebSocket.instances).toHaveLength(3);
  });

  it('does not reconnect when reconnect is disabled or after disconnect', () => {
    vi.useFakeTimers();
    vi.stubGlobal('WebSocket', FakeWebSocket);
    const client = createRealtimeClient({
      url: 'wss://example.com/live',
      reconnect: false,
    });

    client.connect();
    FakeWebSocket.instances[0]?.open();
    FakeWebSocket.instances[0]?.serverClose();
    expect(client.status()).toBe('closed');
    vi.advanceTimersByTime(60000);
    expect(FakeWebSocket.instances).toHaveLength(1);

    const reconnecting = createRealtimeClient({ url: 'wss://example.com/live' });
    reconnecting.connect();
    const socket = FakeWebSocket.instances[1];
    socket?.serverClose();
    expect(reconnecting.status()).toBe('reconnecting');
    reconnecting.disconnect();
    expect(reconnecting.status()).toBe('closed');
    vi.advanceTimersByTime(60000);
    expect(FakeWebSocket.instances).toHaveLength(2);
  });

  it('unsubscribes listeners without affecting other channel subscribers', () => {
    vi.stubGlobal('WebSocket', FakeWebSocket);
    const client = createRealtimeClient({ url: 'wss://example.com/live' });
    client.connect();
    const socket = FakeWebSocket.instances[0];
    socket?.open();

    const calls: string[] = [];
    const listener = (message: RealtimeMessage): void => {
      calls.push(`shared:${message.channel}`);
    };
    const unsubscribeFirst = client.subscribe('posts', listener);
    client.subscribe('posts', (message) => calls.push(`second:${message.channel}`));
    client.subscribe('chat', (message) => calls.push(`chat:${message.channel}`));

    socket?.message({ channel: 'posts', data: 1 });
    expect(calls).toEqual(['shared:posts', 'second:posts']);

    unsubscribeFirst();
    unsubscribeFirst();
    calls.length = 0;
    socket?.message({ channel: 'posts', data: 2 });
    expect(calls).toEqual(['second:posts']);

    socket?.message({ channel: 'chat', data: 3 });
    expect(calls).toEqual(['second:posts', 'chat:chat']);

    const unsubscribeShared = client.subscribe('posts', listener);
    const unsubscribeShared2 = client.subscribe('posts', listener);
    calls.length = 0;
    socket?.message({ channel: 'posts', data: 4 });
    expect(calls).toEqual(['second:posts', 'shared:posts', 'shared:posts']);
    unsubscribeShared();
    calls.length = 0;
    socket?.message({ channel: 'posts', data: 5 });
    expect(calls).toEqual(['second:posts', 'shared:posts']);
    unsubscribeShared2();
  });

  it('parses server-sent events including multi-line data and Last-Event-ID', async () => {
    vi.useFakeTimers();
    const { fetchMock, requests } = stubFetchAndNoEventSource();

    const stream = createEventStream({
      url: 'https://example.com/events',
      withCredentials: true,
    });
    expect(stream.status()).toBe('idle');
    expect(fetchMock).not.toHaveBeenCalled();

    const messages: string[] = [];
    const updates: Array<{ id: number; text: string }> = [];
    stream.on('message', (data) => {
      messages.push(data as string);
    });
    stream.on<{ id: number; text: string }>('update', (data) => {
      updates.push(JSON.parse(data as string) as { id: number; text: string });
    });

    expect(stream.status()).toBe('connecting');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await flushMicrotasks();
    expect(stream.status()).toBe('open');
    expect(requests[0]?.url).toBe('https://example.com/events');
    expect(requests[0]?.init?.method).toBe('GET');
    expect(requests[0]?.init?.credentials).toBe('include');
    expect(requests[0]?.init?.headers?.['Accept']).toBe('text/event-stream');
    expect(requests[0]?.init?.headers?.['Last-Event-ID']).toBeUndefined();

    requests[0]?.reader.push(': keep-alive\r\nevent: update\r\nid: 42\r\n');
    requests[0]?.reader.push('data: {"id":1,\r\ndata: "text":"hello"}\r\n\r\n');
    await flushMicrotasks();
    expect(updates).toEqual([{ id: 1, text: 'hello' }]);

    requests[0]?.reader.push('data: first line\ndata: second line\n\n');
    await flushMicrotasks();
    expect(messages).toEqual(['first line\nsecond line']);

    requests[0]?.reader.push('retry: 250\nid: 43\n\n');
    requests[0]?.reader.close();
    await flushMicrotasks();
    expect(stream.status()).toBe('reconnecting');

    await vi.advanceTimersByTimeAsync(249);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    await flushMicrotasks();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(requests[1]?.init?.headers?.['Last-Event-ID']).toBe('43');
    expect(stream.status()).toBe('open');

    stream.close();
    expect(stream.status()).toBe('closed');
    requests[1]?.reader.push('data: ignored\n\n');
    await flushMicrotasks();
    expect(messages).toEqual(['first line\nsecond line']);
  });

  it('retries SSE requests after errors and closes cleanly', async () => {
    vi.useFakeTimers();
    const requests: RecordedRequest[] = [];
    let attempt = 0;
    const fetchMock = vi.fn((url: string, init?: RecordedRequest['init']) => {
      attempt += 1;
      const reader = new PushReader();
      requests.push({ url, init, reader });
      if (attempt === 1) {
        return Promise.reject(new Error('network down'));
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        body: { getReader: () => reader },
      });
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('EventSource', undefined);

    const stream = createEventStream({ url: 'https://example.com/events' });
    stream.on('message', () => {});
    await flushMicrotasks();
    expect(stream.status()).toBe('reconnecting');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1000);
    await flushMicrotasks();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(stream.status()).toBe('open');

    stream.close();
    expect(stream.status()).toBe('closed');
    expect(requests[0]?.reader.read).toBeTypeOf('function');
  });

  it('closes event streams and updates reactive status', async () => {
    const { fetchMock } = stubFetchAndNoEventSource();
    const created = createEventStream({ url: 'https://example.com/events' });
    expect(created.status()).toBe('idle');
    created.close();
    expect(created.status()).toBe('closed');
    expect(fetchMock).not.toHaveBeenCalled();

    const stream = createEventStream({ url: 'https://example.com/events' });
    let disposeRoot!: () => void;
    const seen: ConnectionStatus[] = [];
    createRoot((dispose) => {
      disposeRoot = dispose;
      createEffect(() => {
        seen.push(stream.status());
      });
    });
    expect(seen).toEqual(['idle']);

    const unsubscribe = stream.on('message', () => {});
    expect(seen).toEqual(['idle', 'connecting']);
    await flushMicrotasks();
    expect(seen).toEqual(['idle', 'connecting', 'open']);

    stream.close();
    expect(stream.status()).toBe('closed');
    expect(seen).toEqual(['idle', 'connecting', 'open', 'closed']);
    unsubscribe();
    unsubscribe();
    disposeRoot();
  });

  it('supports an injectable/fake EventSource binding', () => {
    vi.stubGlobal('EventSource', FakeEventSource);
    const stream = createEventStream({
      url: 'https://example.com/events',
      withCredentials: true,
    });

    expect(FakeEventSource.instances).toHaveLength(0);
    const messages: string[] = [];
    stream.on('message', (data) => {
      messages.push(data as string);
    });

    expect(FakeEventSource.instances).toHaveLength(1);
    const source = FakeEventSource.instances[0];
    expect(source?.url).toBe('https://example.com/events');
    expect(source?.options?.withCredentials).toBe(true);
    expect(stream.status()).toBe('connecting');

    source?.open();
    expect(stream.status()).toBe('open');

    source?.emitMessage('hello there', '7');
    expect(messages).toEqual(['hello there']);

    if (source !== undefined) source.readyState = 0;
    source?.emitError();
    expect(stream.status()).toBe('reconnecting');
    source?.open();
    expect(stream.status()).toBe('open');

    stream.close();
    expect(stream.status()).toBe('closed');
    expect(source?.closed).toBe(true);
  });
});
