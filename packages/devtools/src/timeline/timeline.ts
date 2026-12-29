// Devtools timeline placeholder.
// TODO(Phase 3): record signal writes, effect runs, and component updates in
// chronological order for timeline panels.

/** A single entry in the devtools timeline. */
export interface TimelineEvent {
  readonly type: string;
  readonly timestamp: number;
  readonly details?: Readonly<Record<string, unknown>>;
}

/** Ordered log of devtools events. */
export interface Timeline {
  record(event: TimelineEvent): void;
  entries(): readonly TimelineEvent[];
  clear(): void;
}

/**
 * Creates a devtools timeline.
 *
 * @throws Error until the Phase 3 devtools are implemented.
 */
export function createTimeline(): Timeline {
  throw new Error('@tarsier/devtools: timeline recording is not implemented yet.');
}
