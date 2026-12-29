// Chronological devtools event timeline.

/** A single entry in the devtools timeline. */
export interface TimelineEvent {
  readonly type: string;
  readonly timestamp: number;
  readonly details?: Readonly<Record<string, unknown>>;
}

/** Criteria accepted by timeline filters. */
export interface TimelineFilter {
  readonly type?: string | RegExp | readonly string[];
  readonly since?: number;
  readonly until?: number;
  readonly predicate?: (event: TimelineEvent) => boolean;
}

/** Options for `createTimeline`. */
export interface TimelineOptions {
  /** Whether new events are recorded. Defaults to true. */
  readonly enabled?: boolean;
  /** Maximum retained events. */
  readonly limit?: number;
  /** Custom clock returning milliseconds. Defaults to `Date.now()`. */
  readonly now?: () => number;
}

export type TimelineFilterInput =
  string | RegExp | TimelineFilter | ((event: TimelineEvent) => boolean) | undefined;

/** Ordered log of devtools events. */
export interface Timeline {
  readonly enabled: boolean;
  record(event: TimelineEvent): void;
  record(type: string, details?: Readonly<Record<string, unknown>>): void;
  entries(filter?: TimelineFilterInput): readonly TimelineEvent[];
  events(filter?: TimelineFilterInput): readonly TimelineEvent[];
  filter(filter?: TimelineFilterInput): readonly TimelineEvent[];
  subscribe(listener: (event: TimelineEvent) => void): () => void;
  clear(): void;
  setEnabled(enabled: boolean): void;
}

function matchesType(type: TimelineEvent['type'], filter: TimelineFilter['type']): boolean {
  if (filter === undefined) return true;
  if (typeof filter === 'string') return type === filter;
  if (filter instanceof RegExp) return filter.test(type);
  for (const candidate of filter) {
    if (type === candidate) return true;
  }
  return false;
}

function matchesFilter(event: TimelineEvent, filter: TimelineFilterInput): boolean {
  if (filter === undefined) return true;
  if (typeof filter === 'string' || filter instanceof RegExp) {
    return matchesType(event.type, filter);
  }
  if (typeof filter === 'function') return filter(event);
  if (!matchesType(event.type, filter.type)) return false;
  if (filter.since !== undefined && event.timestamp < filter.since) return false;
  if (filter.until !== undefined && event.timestamp > filter.until) return false;
  if (filter.predicate !== undefined && !filter.predicate(event)) return false;
  return true;
}

export function createTimeline(options?: TimelineOptions): Timeline {
  const now = options?.now ?? (() => Date.now());
  const limit = options?.limit;
  let enabled = options?.enabled ?? true;
  const events: TimelineEvent[] = [];
  const listeners = new Set<(event: TimelineEvent) => void>();

  const appendChronologically = (event: TimelineEvent): void => {
    let index = events.length;
    while (index > 0) {
      const previous = events[index - 1];
      if (previous === undefined || previous.timestamp <= event.timestamp) break;
      index -= 1;
    }
    events.splice(index, 0, event);
    if (limit !== undefined && limit >= 0 && events.length > limit) {
      events.splice(0, events.length - limit);
    }
  };

  function record(event: TimelineEvent): void;
  function record(type: string, details?: Readonly<Record<string, unknown>>): void;
  function record(
    eventOrType: string | TimelineEvent,
    details?: Readonly<Record<string, unknown>>,
  ): void {
    if (!enabled) return;
    let event: TimelineEvent;
    if (typeof eventOrType === 'string') {
      event =
        details !== undefined
          ? { type: eventOrType, timestamp: now(), details }
          : { type: eventOrType, timestamp: now() };
    } else {
      const timestamp =
        typeof eventOrType.timestamp === 'number' && Number.isFinite(eventOrType.timestamp)
          ? eventOrType.timestamp
          : now();
      event =
        eventOrType.details !== undefined
          ? { type: eventOrType.type, timestamp, details: eventOrType.details }
          : { type: eventOrType.type, timestamp };
    }
    appendChronologically(event);
    for (const listener of [...listeners]) {
      try {
        listener(event);
      } catch {
        // Timeline listeners must not break recorders.
      }
    }
  }

  const timeline: Timeline = {
    get enabled(): boolean {
      return enabled;
    },
    record,
    entries(filter) {
      return events.filter((event) => matchesFilter(event, filter)).map((event) => ({ ...event }));
    },
    events(filter) {
      return timeline.entries(filter);
    },
    filter(filter) {
      return timeline.entries(filter);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    clear() {
      events.length = 0;
    },
    setEnabled(next) {
      enabled = next;
    },
  };
  return timeline;
}
