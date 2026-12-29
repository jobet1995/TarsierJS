# @tarsierjs/devtools

> Framework inspection for component trees, signals, timelines, performance, and devtools bridges.

**Status:** implemented (`0.1.0`, not yet published to npm). The package is optional so inspection
code can be left out of production builds.

## Exports

- **Inspector:** `createInspector(options?)` coordinates timeline, performance, signal, component
  tree, and bridge panels with `start()`, `stop()`, `dispose()`, `running`, `timeline`,
  `performance`, `signals`, `bridge`, `getComponentTree()`, `registerComponent()`, and getters.
- **Component tree:** `createComponentRegistry`, `getComponentRegistry`, `registerComponent`,
  `unregisterComponent`, `getComponentTree`, `clearComponentTree`, `resetComponentTree`.
- **Signals:** `createSignalInspector`, `registerSignal`, `trackSignal`, `unregisterSignal`,
  `getRegisteredSignals`, `clearSignalRegistry`.
- **Performance:** `createPerformanceMonitor` with `mark`, `measure`, and `average` samples.
- **Timeline:** `createTimeline` with event collection, subscriptions, filtering, and chronological
  ordering.
- **Bridge:** `createDevtoolsBridge` with `emit`, `on`, `off`, `disconnect`, and message history.

Types include `Inspector`, `InspectorOptions`, `ComponentRegistry`, `ComponentTreeNode`,
`SignalInspector`, `SignalSnapshot`, `PerformanceMonitor`, `PerformanceSample`, `Timeline`,
`TimelineEvent`, `TimelineFilter`, `DevtoolsBridge`, and `DevtoolsBridgeMessage`.

## Usage

```ts
import { createInspector } from '@tarsierjs/devtools';

const inspector = createInspector();
const component = inspector.registerComponent('Counter');
inspector.performance.mark('update-start');
inspector.timeline.record({ type: 'signal', name: 'count' });
console.log(inspector.getComponentTree());
component.unmount();
inspector.dispose();
```

Collectors start paused (`enabled: false`) and activate when the inspector starts or when a
standalone collector is enabled. Global registry helpers operate on one shared registry per process;
create isolated registries for tests.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsierjs/core`
- `@tarsierjs/reactivity`
