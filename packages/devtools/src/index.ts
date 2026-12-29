// Public entry point for @tarsier/devtools.
//
// Phase 3 priority: implement framework inspection and debugging. Every export
// below is a typed placeholder that throws a "not implemented" error.
export { createInspector } from './inspector/inspector.js';
export type { Inspector, InspectorOptions } from './inspector/inspector.js';
export { getComponentTree } from './component-tree/component-tree.js';
export type { ComponentTreeNode } from './component-tree/component-tree.js';
export { createSignalInspector } from './signal-inspector/signal-inspector.js';
export type { SignalInspector, SignalSnapshot } from './signal-inspector/signal-inspector.js';
export { createPerformanceMonitor } from './performance/performance-monitor.js';
export type { PerformanceMonitor, PerformanceSample } from './performance/performance-monitor.js';
export { createTimeline } from './timeline/timeline.js';
export type { Timeline, TimelineEvent } from './timeline/timeline.js';
export { createDevtoolsBridge } from './bridge/devtools-bridge.js';
export type { DevtoolsBridge } from './bridge/devtools-bridge.js';
