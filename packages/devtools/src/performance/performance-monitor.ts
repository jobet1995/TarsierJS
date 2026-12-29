// Performance monitoring for render, effect, and scheduler timings.

/** A recorded timing sample. */
export interface PerformanceSample {
  readonly label: string;
  readonly durationMs: number;
}

/** Options for `createPerformanceMonitor`. */
export interface PerformanceMonitorOptions {
  /** Whether samples are collected. Defaults to true. */
  readonly enabled?: boolean;
  /** Custom clock returning milliseconds. Defaults to `performance.now()`. */
  readonly now?: () => number;
  /** Maximum number of samples retained. */
  readonly limit?: number;
}

/** Records named timings for devtools panels. */
export interface PerformanceMonitor {
  readonly enabled: boolean;
  record(label: string, durationMs: number): void;
  /** Records a timestamp mark that can be measured later. */
  mark(name: string): void;
  /** Measures between marks (or an explicit duration) and records the sample. */
  measure(label: string, startMark?: string | number, endMark?: string): PerformanceSample;
  /** Returns the average duration for `label`, or across every sample. */
  average(label?: string): number;
  snapshot(): readonly PerformanceSample[];
  clear(): void;
  setEnabled(enabled: boolean): void;
}

function defaultNow(): number {
  const performanceLike = (globalThis as { readonly performance?: { readonly now?: () => number } })
    .performance;
  if (performanceLike !== undefined && typeof performanceLike.now === 'function') {
    return performanceLike.now();
  }
  return Date.now();
}

export function createPerformanceMonitor(options?: PerformanceMonitorOptions): PerformanceMonitor {
  const now = options?.now ?? defaultNow;
  const limit = options?.limit;
  let enabled = options?.enabled ?? true;
  const samples: PerformanceSample[] = [];
  const marks = new Map<string, number>();

  const append = (sample: PerformanceSample): void => {
    samples.push(sample);
    if (limit !== undefined && limit >= 0 && samples.length > limit) {
      samples.splice(0, samples.length - limit);
    }
  };

  const monitor: PerformanceMonitor = {
    get enabled(): boolean {
      return enabled;
    },
    record(label, durationMs) {
      if (!enabled) return;
      if (typeof label !== 'string' || label.length === 0) return;
      if (typeof durationMs !== 'number' || Number.isNaN(durationMs)) return;
      append({ label, durationMs });
    },
    mark(name) {
      if (!enabled) return;
      if (typeof name !== 'string' || name.length === 0) return;
      marks.set(name, now());
    },
    measure(label, startMark, endMark) {
      let start: number;
      let end: number;

      if (typeof startMark === 'number') {
        start = now();
        end = start + startMark;
      } else {
        const startTime = startMark !== undefined ? marks.get(startMark) : marks.get(label);
        start = startTime ?? now();
        const endTime = endMark !== undefined ? marks.get(endMark) : now();
        end = endTime ?? now();
      }

      const durationMs = Math.max(0, end - start);
      const sample: PerformanceSample = { label, durationMs };
      if (enabled) append(sample);
      return sample;
    },
    average(label) {
      const matching =
        label === undefined ? samples : samples.filter((sample) => sample.label === label);
      if (matching.length === 0) return 0;
      let total = 0;
      for (const sample of matching) total += sample.durationMs;
      return total / matching.length;
    },
    snapshot() {
      return samples.map((sample) => ({ ...sample }));
    },
    clear() {
      samples.length = 0;
      marks.clear();
    },
    setEnabled(next) {
      enabled = next;
    },
  };
  return monitor;
}
