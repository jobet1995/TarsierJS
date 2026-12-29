// Performance monitoring placeholder.
// TODO(Phase 3): collect render, effect, and scheduler timings with minimal
// overhead when the inspector is disabled.

/** A recorded timing sample. */
export interface PerformanceSample {
  readonly label: string;
  readonly durationMs: number;
}

/** Records named timings for devtools panels. */
export interface PerformanceMonitor {
  record(label: string, durationMs: number): void;
  snapshot(): readonly PerformanceSample[];
  clear(): void;
}

/**
 * Creates a performance monitor.
 *
 * @throws Error until the Phase 3 devtools are implemented.
 */
export function createPerformanceMonitor(): PerformanceMonitor {
  throw new Error('@tarsier/devtools: performance monitoring is not implemented yet.');
}
