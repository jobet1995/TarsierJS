// Devtools bridge connecting the runtime to devtools front-ends.

/** Listener invoked for messages delivered over a bridge. */
export type DevtoolsBridgeListener = (payload: unknown) => void;

/** A structured bridge message. */
export interface DevtoolsBridgeMessage {
  readonly type: string;
  readonly payload?: unknown;
}

/** Optional configuration for `createDevtoolsBridge`. */
export interface DevtoolsBridgeOptions {
  /** Called after a connection is established. */
  readonly onConnect?: () => void;
  /** Called after the bridge disconnects. */
  readonly onDisconnect?: () => void;
}

/** Bridge between the runtime and devtools front-ends. */
export interface DevtoolsBridge {
  readonly connected: boolean;
  connect(): void;
  disconnect(): void;
  emit(type: string, payload?: unknown): void;
  emit(message: DevtoolsBridgeMessage): void;
  on(type: string, listener: DevtoolsBridgeListener): () => void;
  off(type: string, listener: DevtoolsBridgeListener): void;
}

export function createDevtoolsBridge(options?: DevtoolsBridgeOptions): DevtoolsBridge {
  let connected = false;
  const listeners = new Map<string, Set<DevtoolsBridgeListener>>();

  const dispatch = (type: string, payload: unknown): void => {
    const exact = listeners.get(type);
    if (exact !== undefined) {
      for (const listener of [...exact]) {
        try {
          listener(payload);
        } catch {
          // A broken front-end listener must not break the runtime.
        }
      }
    }
    if (type !== '*') {
      const wildcard = listeners.get('*');
      if (wildcard !== undefined) {
        for (const listener of [...wildcard]) {
          try {
            listener({ type, payload });
          } catch {
            // Ignore listener failures.
          }
        }
      }
    }
  };

  const bridge: DevtoolsBridge = {
    get connected(): boolean {
      return connected;
    },
    connect() {
      if (connected) return;
      connected = true;
      options?.onConnect?.();
      dispatch('connect', undefined);
    },
    disconnect() {
      if (!connected) return;
      connected = false;
      dispatch('disconnect', undefined);
      options?.onDisconnect?.();
    },
    emit(typeOrMessage: string | DevtoolsBridgeMessage, payload?: unknown) {
      if (!connected) return;
      if (typeof typeOrMessage === 'string') {
        dispatch(typeOrMessage, payload);
        return;
      }
      dispatch(typeOrMessage.type, typeOrMessage.payload);
    },
    on(type, listener) {
      let bucket = listeners.get(type);
      if (bucket === undefined) {
        bucket = new Set<DevtoolsBridgeListener>();
        listeners.set(type, bucket);
      }
      bucket.add(listener);
      return () => {
        bucket?.delete(listener);
        if (bucket !== undefined && bucket.size === 0) listeners.delete(type);
      };
    },
    off(type, listener) {
      const bucket = listeners.get(type);
      if (bucket === undefined) return;
      bucket.delete(listener);
      if (bucket.size === 0) listeners.delete(type);
    },
  };
  return bridge;
}
