// Top-level devtools inspector coordinating component, signal, timeline,
// performance, and bridge panels.
import { createDevtoolsBridge, type DevtoolsBridge } from '../bridge/devtools-bridge.js';
import {
  getComponentRegistry,
  getComponentTree,
  registerComponent as registerGlobalComponent,
  type ComponentNodeHandle,
  type ComponentRegistrationOptions,
  type ComponentRegistry,
  type ComponentTreeNode,
} from '../component-tree/component-tree.js';
import {
  createPerformanceMonitor,
  type PerformanceMonitor,
  type PerformanceMonitorOptions,
} from '../performance/performance-monitor.js';
import {
  createSignalInspector,
  type SignalInspector,
  type SignalInspectorOptions,
} from '../signal-inspector/signal-inspector.js';
import { createTimeline, type Timeline, type TimelineOptions } from '../timeline/timeline.js';

/** Options for `createInspector`. */
export interface InspectorOptions {
  /** Optional application target to inspect. */
  readonly target?: unknown;
  /** Optional custom timeline collector. */
  readonly timeline?: Timeline;
  /** Optional custom performance collector. */
  readonly performance?: PerformanceMonitor;
  /** Optional custom signal inspector. */
  readonly signalInspector?: SignalInspector;
  /** Optional custom devtools bridge. */
  readonly bridge?: DevtoolsBridge;
  /** Optional custom component registry. */
  readonly componentRegistry?: ComponentRegistry;
}

/** Top-level devtools inspector coordinating the individual panels. */
export interface Inspector {
  /** Whether the inspector is currently collecting data. */
  readonly running: boolean;
  /** Timeline panel collector. */
  readonly timeline: Timeline;
  /** Performance panel collector. */
  readonly performance: PerformanceMonitor;
  /** Signal panel collector. */
  readonly signals: SignalInspector;
  /** Alias for `signals`. */
  readonly signalInspector: SignalInspector;
  /** Bridge to devtools front-ends. */
  readonly bridge: DevtoolsBridge;
  /** Starts collecting framework data. */
  start(): void;
  /** Stops collecting framework data. */
  stop(): void;
  getTimeline(): Timeline;
  getPerformanceMonitor(): PerformanceMonitor;
  getPerformance(): PerformanceMonitor;
  getSignalInspector(): SignalInspector;
  getSignals(): SignalInspector;
  getBridge(): DevtoolsBridge;
  /** Captures the current component tree snapshot. */
  getComponentTree(): ComponentTreeNode | null;
  /** Alias for `getComponentTree`. */
  componentTree(): ComponentTreeNode | null;
  /** Registers a component in the configured registry. */
  registerComponent(name: string, options?: ComponentRegistrationOptions): ComponentNodeHandle;
  /** Stops collectors, disconnects the bridge, and releases resources. */
  dispose(): void;
}

function isTreeNode(value: unknown): value is ComponentTreeNode {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as { id?: unknown; name?: unknown; children?: unknown };
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    Array.isArray(candidate.children)
  );
}

function isRegistry(value: unknown): value is ComponentRegistry {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as { getTree?: unknown; register?: unknown };
  return typeof candidate.getTree === 'function' && typeof candidate.register === 'function';
}

function treeFromTarget(target: unknown): ComponentTreeNode | null {
  if (target === undefined || target === null) return null;
  if (isTreeNode(target)) return target;
  if (isRegistry(target)) return target.getTree();

  if (typeof target === 'object' || typeof target === 'function') {
    const candidate = target as {
      getComponentTree?: unknown;
      componentTree?: unknown;
      tree?: unknown;
      getTree?: unknown;
    };
    for (const key of ['getComponentTree', 'getTree'] as const) {
      const method = candidate[key];
      if (typeof method === 'function') {
        try {
          const result: unknown = (method as () => unknown).call(target);
          if (result === null || isTreeNode(result)) return result;
        } catch {
          // Ignore malformed targets.
        }
      }
    }
    for (const key of ['componentTree', 'tree'] as const) {
      const value = candidate[key];
      if (isTreeNode(value)) return value;
      if (typeof value === 'function') {
        try {
          const result: unknown = (value as () => unknown).call(target);
          if (result === null || isTreeNode(result)) return result;
        } catch {
          // Ignore malformed targets.
        }
      }
    }
  }
  return null;
}

function registerWithTarget(
  target: unknown,
  name: string,
  options?: ComponentRegistrationOptions,
): ComponentNodeHandle | null {
  if (target === undefined || target === null) return null;
  if (isRegistry(target)) return target.register(name, options);
  if (typeof target === 'object' || typeof target === 'function') {
    const candidate = target as { registerComponent?: unknown; register?: unknown };
    const method = candidate.registerComponent ?? candidate.register;
    if (typeof method === 'function') {
      try {
        const result: unknown = (method as (...args: unknown[]) => unknown).call(
          target,
          name,
          options,
        );
        if (
          typeof result === 'object' &&
          result !== null &&
          typeof (result as { id?: unknown }).id === 'string'
        ) {
          return result as ComponentNodeHandle;
        }
      } catch {
        // Fall back to the global registry.
      }
    }
  }
  return null;
}

export function createInspector(options?: InspectorOptions): Inspector {
  let running = false;
  const componentRegistry = options?.componentRegistry;
  const timelineOptions: TimelineOptions = { enabled: false };
  const performanceOptions: PerformanceMonitorOptions = { enabled: false };
  const signalOptions: SignalInspectorOptions = { enabled: false, includeGlobal: true };

  const timeline = options?.timeline ?? createTimeline(timelineOptions);
  const performance = options?.performance ?? createPerformanceMonitor(performanceOptions);
  const signals = options?.signalInspector ?? createSignalInspector(signalOptions);
  const bridge = options?.bridge ?? createDevtoolsBridge();

  const updateCollectors = (enabled: boolean): void => {
    timeline.setEnabled(enabled);
    performance.setEnabled(enabled);
    if (signals.enabled !== enabled) signals.setEnabled(enabled);
  };

  const resolveTree = (): ComponentTreeNode | null => {
    if (options?.target !== undefined) {
      const fromTarget = treeFromTarget(options.target);
      if (fromTarget !== null) return fromTarget;
    }
    if (componentRegistry !== undefined) return componentRegistry.getTree();
    return getComponentTree();
  };

  const inspector: Inspector = {
    get running(): boolean {
      return running;
    },
    timeline,
    performance,
    signals,
    signalInspector: signals,
    bridge,
    start() {
      if (running) return;
      running = true;
      updateCollectors(true);
    },
    stop() {
      if (!running) return;
      running = false;
      updateCollectors(false);
    },
    getTimeline() {
      return timeline;
    },
    getPerformanceMonitor() {
      return performance;
    },
    getPerformance() {
      return performance;
    },
    getSignalInspector() {
      return signals;
    },
    getSignals() {
      return signals;
    },
    getBridge() {
      return bridge;
    },
    getComponentTree() {
      return resolveTree();
    },
    componentTree() {
      return inspector.getComponentTree();
    },
    registerComponent(name, registrationOptions) {
      return (
        registerWithTarget(options?.target, name, registrationOptions) ??
        registerWithTarget(componentRegistry, name, registrationOptions) ??
        registerGlobalComponent(name, registrationOptions)
      );
    },
    dispose() {
      if (running) inspector.stop();
      bridge.disconnect();
    },
  };

  return inspector;
}

// Re-export the default registry helper for inspector consumers.
export function getDefaultComponentRegistry(): ComponentRegistry {
  return getComponentRegistry();
}
