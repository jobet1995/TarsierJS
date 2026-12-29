// Reactive Server-Sent Events stream with a built-in SSE frame parser.
//
// The stream connects lazily on the first `on()` subscription so creating it
// is SSR-safe and does not touch browser or network globals. When an
// `EventSource` implementation is available it is used directly; otherwise a
// `fetch` streaming fallback parses `text/event-stream` frames itself,
// supports reconnects, and sends the last event id via `Last-Event-ID`.
import { createSignal } from '@tarsierjs/reactivity';
import type { ConnectionStatus } from '../realtime/realtime-types.js';
import type { EventStream, EventStreamOptions } from './event-stream-types.js';

interface FetchRequestInitLike {
  method?: string;
  headers?: Record<string, string>;
  credentials?: 'include' | 'same-origin';
  signal?: unknown;
}

interface FetchResponseLike {
  readonly ok?: boolean;
  readonly status?: number;
  readonly body?: unknown;
  text?: () => Promise<string>;
  arrayBuffer?: () => Promise<ArrayBuffer>;
}

type FetchLike = (input: string, init?: FetchRequestInitLike) => Promise<FetchResponseLike>;

interface ReaderResultLike {
  readonly done?: boolean;
  readonly value?: unknown;
}

interface ReaderLike {
  read(): Promise<ReaderResultLike>;
  releaseLock?: () => void;
}

interface BodyLike {
  getReader?: () => ReaderLike;
  [Symbol.asyncIterator]?: () => AsyncIterator<unknown>;
}

interface MessageEventLike {
  readonly data?: unknown;
  readonly lastEventId?: unknown;
}

interface EventSourceLike {
  onopen?: ((event?: unknown) => void) | null;
  onmessage?: ((event: MessageEventLike) => void) | null;
  onerror?: ((event?: unknown) => void) | null;
  addEventListener?: (type: string, listener: (event: unknown) => void) => void;
  removeEventListener?: (type: string, listener: (event: unknown) => void) => void;
  close(): void;
  readonly readyState?: number;
}

type EventSourceConstructor = new (
  url: string,
  options?: { readonly withCredentials?: boolean },
) => EventSourceLike;

interface TextDecoderLike {
  decode(input?: Uint8Array, options?: { readonly stream?: boolean }): string;
}

type TextDecoderConstructor = new (label?: string) => TextDecoderLike;

interface AbortControllerLike {
  readonly signal: unknown;
  abort(): void;
}

type AbortControllerConstructor = new () => AbortControllerLike;

interface TimerFunctions {
  setTimeout(handler: () => void, timeout: number): unknown;
  clearTimeout(handle: unknown): void;
}

const DEFAULT_RETRY_MS = 1000;
const MAX_RECONNECT_DELAY = 30000;
const MAX_RECONNECT_ATTEMPTS = 5;
const INITIAL_FETCH: unknown = (globalThis as unknown as { fetch?: unknown }).fetch;

function getGlobalFetch(): FetchLike | undefined {
  const candidate = (globalThis as unknown as { fetch?: unknown }).fetch;
  return typeof candidate === 'function' ? (candidate as FetchLike) : undefined;
}

function getGlobalEventSource(): EventSourceConstructor | undefined {
  const candidate = (globalThis as unknown as { EventSource?: unknown }).EventSource;
  return typeof candidate === 'function' ? (candidate as EventSourceConstructor) : undefined;
}

function getGlobalTextDecoder(): TextDecoderConstructor | undefined {
  const candidate = (globalThis as unknown as { TextDecoder?: unknown }).TextDecoder;
  return typeof candidate === 'function' ? (candidate as TextDecoderConstructor) : undefined;
}

function getTimers(): TimerFunctions {
  const scope = globalThis as unknown as {
    setTimeout?: unknown;
    clearTimeout?: unknown;
  };
  if (typeof scope.setTimeout !== 'function' || typeof scope.clearTimeout !== 'function') {
    throw new Error('@tarsierjs/realtime: timer functions are not available.');
  }
  return scope as unknown as TimerFunctions;
}

function createAbortController(): AbortControllerLike | null {
  const candidate = (globalThis as unknown as { AbortController?: unknown }).AbortController;
  if (typeof candidate !== 'function') return null;
  try {
    return new (candidate as AbortControllerConstructor)();
  } catch {
    return null;
  }
}

function fallbackDecode(bytes: Uint8Array): string {
  let output = '';
  for (const byte of bytes) {
    output += String.fromCharCode(byte);
  }
  return output;
}

function isOkResponse(response: FetchResponseLike | null | undefined): boolean {
  if (response === null || response === undefined) return false;
  if (response.ok === false) return false;
  if (typeof response.status === 'number' && (response.status < 200 || response.status >= 300)) {
    return false;
  }
  return true;
}

/**
 * Creates a reactive Server-Sent Events stream.
 *
 * The stream stays `idle` until the first listener is registered with `on()`,
 * then transitions through `connecting`/`open`/`reconnecting` and finally
 * `closed` when `close()` is called (or after repeated connection failures).
 */
export function createEventStream(options: EventStreamOptions): EventStream {
  const url = options.url;
  const withCredentials = options.withCredentials === true;
  const [status, setStatusSignal] = createSignal<ConnectionStatus>('idle', {
    name: 'event-stream.status',
  });
  const listeners = new Map<string, Set<(data: unknown) => void>>();

  let started = false;
  let closed = false;
  let transport: 'fetch' | 'eventsource' | null = null;
  let lastEventId = '';
  let retryMs = DEFAULT_RETRY_MS;
  let reconnectAttempts = 0;
  let reconnectTimer: unknown = null;
  let streamGeneration = 0;

  let eventSource: EventSourceLike | null = null;
  let detachEventSource: (() => void) | null = null;
  const attachedEventSourceEvents = new Set<string>();

  let abortController: AbortControllerLike | null = null;

  let lineBuffer = '';
  let dataBuffer = '';
  let eventType = '';
  let skipLeadingLF = false;
  let decoder: TextDecoderLike | null = null;
  let decoderInitialized = false;

  function setStatus(next: ConnectionStatus): void {
    setStatusSignal(next);
  }

  function dispatch(eventName: string, data: string): void {
    if (closed) return;
    const eventListeners = listeners.get(eventName);
    if (eventListeners === undefined) return;
    for (const listener of [...eventListeners]) {
      if (eventListeners.has(listener)) listener(data);
    }
  }

  function resetParser(): void {
    lineBuffer = '';
    dataBuffer = '';
    eventType = '';
    skipLeadingLF = false;
    decoder = null;
    decoderInitialized = false;
  }

  function processLine(line: string): void {
    if (line.length === 0) {
      if (dataBuffer.length > 0) {
        const data = dataBuffer.endsWith('\n') ? dataBuffer.slice(0, -1) : dataBuffer;
        dispatch(eventType.length > 0 ? eventType : 'message', data);
      }
      dataBuffer = '';
      eventType = '';
      return;
    }

    if (line.startsWith(':')) return;

    const colon = line.indexOf(':');
    let field: string;
    let value: string;
    if (colon === -1) {
      field = line;
      value = '';
    } else {
      field = line.slice(0, colon);
      value = line.slice(colon + 1);
      if (value.startsWith(' ')) value = value.slice(1);
    }

    switch (field) {
      case 'event':
        eventType = value;
        break;
      case 'data':
        dataBuffer += `${value}\n`;
        break;
      case 'id':
        if (!value.includes('\u0000')) lastEventId = value;
        break;
      case 'retry':
        if (/^[0-9]+$/.test(value)) {
          const parsed = Number(value);
          if (Number.isFinite(parsed) && parsed >= 0) retryMs = parsed;
        }
        break;
      default:
        break;
    }
  }

  function feed(text: string): void {
    let input = text;
    if (skipLeadingLF && input.length > 0) {
      if (input.startsWith('\n')) input = input.slice(1);
      skipLeadingLF = false;
    }
    lineBuffer += input;

    while (lineBuffer.length > 0) {
      let lineEnd = -1;
      let terminatorLength = 1;
      for (let index = 0; index < lineBuffer.length; index += 1) {
        const code = lineBuffer.charCodeAt(index);
        if (code === 10) {
          lineEnd = index;
          terminatorLength = 1;
          break;
        }
        if (code === 13) {
          lineEnd = index;
          if (index + 1 < lineBuffer.length) {
            terminatorLength = lineBuffer.charCodeAt(index + 1) === 10 ? 2 : 1;
          } else {
            terminatorLength = 1;
            skipLeadingLF = true;
          }
          break;
        }
      }
      if (lineEnd === -1) break;

      const line = lineBuffer.slice(0, lineEnd);
      lineBuffer = lineBuffer.slice(lineEnd + terminatorLength);
      processLine(line);
      if (skipLeadingLF) break;
    }
  }

  function finalizeParser(): void {
    if (decoder !== null) {
      const tail = decoder.decode();
      if (tail.length > 0) feed(tail);
    }
    lineBuffer = '';
    dataBuffer = '';
    eventType = '';
    skipLeadingLF = false;
    decoder = null;
    decoderInitialized = false;
  }

  function getDecoder(): TextDecoderLike | null {
    if (!decoderInitialized) {
      decoderInitialized = true;
      const Constructor = getGlobalTextDecoder();
      decoder = Constructor === undefined ? null : new Constructor('utf-8');
    }
    return decoder;
  }

  function decodeChunk(value: unknown): string {
    if (typeof value === 'string') return value;
    if (value instanceof Uint8Array) {
      const activeDecoder = getDecoder();
      return activeDecoder === null
        ? fallbackDecode(value)
        : activeDecoder.decode(value, { stream: true });
    }
    if (value instanceof ArrayBuffer) {
      const bytes = new Uint8Array(value);
      const activeDecoder = getDecoder();
      return activeDecoder === null
        ? fallbackDecode(bytes)
        : activeDecoder.decode(bytes, { stream: true });
    }
    if (ArrayBuffer.isView(value)) {
      const view = value as {
        readonly buffer: ArrayBuffer;
        readonly byteOffset: number;
        readonly byteLength: number;
      };
      const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
      const activeDecoder = getDecoder();
      return activeDecoder === null
        ? fallbackDecode(bytes)
        : activeDecoder.decode(bytes, { stream: true });
    }
    return String(value);
  }

  function cancelReconnectTimer(): void {
    if (reconnectTimer === null) return;
    const timer = reconnectTimer;
    reconnectTimer = null;
    try {
      getTimers().clearTimeout(timer);
    } catch {
      // Ignore environments without timers.
    }
  }

  function scheduleReconnect(): void {
    if (closed || reconnectTimer !== null) return;
    if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      setStatus('closed');
      return;
    }
    reconnectAttempts += 1;
    setStatus('reconnecting');
    const delay = Math.min(MAX_RECONNECT_DELAY, retryMs);
    try {
      reconnectTimer = getTimers().setTimeout(() => {
        reconnectTimer = null;
        if (closed) return;
        if (transport === 'eventsource') {
          const EventSourceCtor = getGlobalEventSource();
          if (EventSourceCtor !== undefined) {
            startEventSource(EventSourceCtor);
            return;
          }
        }
        if (getGlobalFetch() !== undefined) {
          startFetch();
          return;
        }
        setStatus('closed');
      }, delay);
    } catch {
      setStatus('closed');
    }
  }

  function handleFailure(generation: number): void {
    if (closed || generation !== streamGeneration) return;
    scheduleReconnect();
  }

  async function consumeResponse(response: FetchResponseLike, generation: number): Promise<void> {
    resetParser();
    const body = response.body;

    if (body !== null && body !== undefined) {
      const bodyLike = body as BodyLike;
      if (typeof bodyLike.getReader === 'function') {
        const reader = bodyLike.getReader();
        try {
          while (true) {
            const result = await reader.read();
            if (closed || generation !== streamGeneration) return;
            if (result.done === true) break;
            if (result.value !== undefined) feed(decodeChunk(result.value));
          }
        } finally {
          if (typeof reader.releaseLock === 'function') {
            try {
              reader.releaseLock();
            } catch {
              // Ignore lock cleanup failures.
            }
          }
        }
        finalizeParser();
        return;
      }

      if (typeof bodyLike[Symbol.asyncIterator] === 'function') {
        for await (const chunk of bodyLike as AsyncIterable<unknown>) {
          if (closed || generation !== streamGeneration) return;
          feed(decodeChunk(chunk));
        }
        finalizeParser();
        return;
      }

      if (typeof body === 'string') {
        feed(body);
        finalizeParser();
        return;
      }

      if (body instanceof Uint8Array || body instanceof ArrayBuffer || ArrayBuffer.isView(body)) {
        feed(decodeChunk(body));
        finalizeParser();
        return;
      }
    }

    if (typeof response.text === 'function') {
      const text = await response.text();
      if (closed || generation !== streamGeneration) return;
      feed(text);
      finalizeParser();
      return;
    }

    if (typeof response.arrayBuffer === 'function') {
      const buffer = await response.arrayBuffer();
      if (closed || generation !== streamGeneration) return;
      feed(decodeChunk(buffer));
      finalizeParser();
    }
  }

  function startFetch(): void {
    if (closed) return;
    transport = 'fetch';
    const fetchImpl = getGlobalFetch();
    if (fetchImpl === undefined) {
      setStatus('closed');
      return;
    }

    const generation = ++streamGeneration;
    const headers: Record<string, string> = { Accept: 'text/event-stream' };
    if (lastEventId.length > 0) headers['Last-Event-ID'] = lastEventId;
    const init: FetchRequestInitLike = {
      method: 'GET',
      headers,
      credentials: withCredentials ? 'include' : 'same-origin',
    };
    const controller = createAbortController();
    if (controller !== null) {
      abortController = controller;
      init.signal = controller.signal;
    }

    let request: Promise<FetchResponseLike>;
    try {
      request = fetchImpl(url, init);
    } catch {
      handleFailure(generation);
      return;
    }

    Promise.resolve(request).then(
      (response) => {
        if (closed || generation !== streamGeneration) return;
        if (!isOkResponse(response)) {
          handleFailure(generation);
          return;
        }
        reconnectAttempts = 0;
        setStatus('open');
        return consumeResponse(response, generation).then(
          () => {
            if (closed || generation !== streamGeneration) return;
            scheduleReconnect();
          },
          () => {
            handleFailure(generation);
          },
        );
      },
      () => {
        handleFailure(generation);
      },
    );
  }

  function attachEventSourceListener(
    source: EventSourceLike,
    eventName: string,
    seen: WeakSet<object>,
    callback: (event: unknown) => void,
  ): void {
    const add = source.addEventListener;
    if (typeof add !== 'function') return;
    const handler = (event: unknown): void => {
      if (typeof event === 'object' && event !== null) {
        if (seen.has(event)) return;
        seen.add(event);
      }
      if (closed || eventSource !== source) return;
      callback(event);
    };
    add.call(source, eventName, handler);
  }

  function handleEventSourceMessage(eventName: string, event: unknown): void {
    let data = '';
    if (typeof event === 'string') {
      data = event;
    } else if (typeof event === 'object' && event !== null) {
      const message = event as MessageEventLike;
      data = message.data === undefined ? '' : String(message.data);
      if (typeof message.lastEventId === 'string') {
        lastEventId = message.lastEventId;
      }
    }
    dispatch(eventName, data);
  }

  function startEventSource(Constructor: EventSourceConstructor): void {
    if (closed) return;
    transport = 'eventsource';
    let source: EventSourceLike;
    try {
      source = new Constructor(url, { withCredentials });
    } catch {
      scheduleReconnect();
      return;
    }

    eventSource = source;
    const seen = new WeakSet<object>();
    const makeHandler = (callback: (event: unknown) => void): ((event?: unknown) => void) => {
      return (event?: unknown): void => {
        if (typeof event === 'object' && event !== null) {
          if (seen.has(event)) return;
          seen.add(event);
        }
        if (closed || eventSource !== source) return;
        callback(event);
      };
    };
    const rawOpen = (): void => {
      reconnectAttempts = 0;
      setStatus('open');
    };
    const rawError = (): void => {
      handleEventSourceError(source);
    };
    const rawMessage = (event: unknown): void => {
      handleEventSourceMessage('message', event);
    };
    const onOpen = makeHandler(rawOpen);
    const onError = makeHandler(rawError);
    const onMessage = makeHandler(rawMessage);

    source.onopen = onOpen;
    source.onmessage = onMessage as (event: MessageEventLike) => void;
    source.onerror = onError;
    if (typeof source.addEventListener === 'function') {
      attachEventSourceListener(source, 'open', seen, rawOpen);
      attachEventSourceListener(source, 'error', seen, rawError);
      attachEventSourceListener(source, 'message', seen, rawMessage);
    }

    attachedEventSourceEvents.clear();
    attachedEventSourceEvents.add('message');
    for (const eventName of listeners.keys()) {
      if (eventName !== 'message' && !attachedEventSourceEvents.has(eventName)) {
        attachedEventSourceEvents.add(eventName);
        attachEventSourceListener(source, eventName, seen, (event) => {
          handleEventSourceMessage(eventName, event);
        });
      }
    }

    detachEventSource = () => {
      source.onopen = null;
      source.onmessage = null;
      source.onerror = null;
    };
  }

  function handleEventSourceError(source: EventSourceLike): void {
    if (source.readyState === 0) {
      setStatus('reconnecting');
      return;
    }
    const detach = detachEventSource;
    detachEventSource = null;
    eventSource = null;
    detach?.();
    try {
      source.close();
    } catch {
      // Ignore close failures while handling an error.
    }
    streamGeneration += 1;
    scheduleReconnect();
  }

  function start(): void {
    started = true;
    setStatus('connecting');
    const EventSourceCtor = getGlobalEventSource();
    const fetchImpl = getGlobalFetch();
    if (fetchImpl !== undefined && (EventSourceCtor === undefined || fetchImpl !== INITIAL_FETCH)) {
      startFetch();
      return;
    }
    if (EventSourceCtor !== undefined) {
      startEventSource(EventSourceCtor);
      return;
    }
    setStatus('closed');
    throw new Error('@tarsierjs/realtime: no EventSource or fetch implementation is available.');
  }

  function close(): void {
    if (closed) return;
    closed = true;
    started = false;
    cancelReconnectTimer();
    streamGeneration += 1;

    if (abortController !== null) {
      const controller = abortController;
      abortController = null;
      try {
        controller.abort();
      } catch {
        // Ignore abort failures.
      }
    }

    if (eventSource !== null) {
      const source = eventSource;
      eventSource = null;
      const detach = detachEventSource;
      detachEventSource = null;
      detach?.();
      attachedEventSourceEvents.clear();
      try {
        source.close();
      } catch {
        // Ignore close failures.
      }
    }

    listeners.clear();
    setStatus('closed');
  }

  return {
    status,

    on<TData = unknown>(event: string, listener: (data: TData) => void): () => void {
      if (closed) return () => {};
      const entry = (data: unknown): void => {
        listener(data as TData);
      };
      let eventListeners = listeners.get(event);
      if (eventListeners === undefined) {
        eventListeners = new Set();
        listeners.set(event, eventListeners);
      }
      eventListeners.add(entry);

      if (!started) {
        start();
      } else if (
        transport === 'eventsource' &&
        eventSource !== null &&
        event !== 'message' &&
        !attachedEventSourceEvents.has(event)
      ) {
        attachedEventSourceEvents.add(event);
        attachEventSourceListener(eventSource, event, new WeakSet<object>(), (eventData) => {
          handleEventSourceMessage(event, eventData);
        });
      }

      let active = true;
      return () => {
        if (!active) return;
        active = false;
        const current = listeners.get(event);
        if (current === undefined) return;
        current.delete(entry);
        if (current.size === 0) listeners.delete(event);
      };
    },

    close,
  };
}
