---
title: Devtools API
---

# `@jobet1995/devtools` API

Optional inspection primitives for component trees, signals, timelines, performance samples, and
front-end bridges. The package is separate from the runtime so it can be excluded from production
builds.

## Exports

### Inspector

| Export                          | Description                                                             |
| ------------------------------- | ----------------------------------------------------------------------- |
| `createInspector(options?)`     | Coordinates component, signal, timeline, performance, and bridge panels |
| `getDefaultComponentRegistry()` | Returns the shared default component registry                           |

`Inspector` exposes `running`, `timeline`, `performance`, `signals` (alias `signalInspector`),
`bridge`, `start()`, `stop()`, `dispose()`, `getTimeline()`, `getPerformanceMonitor()` (alias
`getPerformance()`), `getSignalInspector()` (alias `getSignals()`), `getBridge()`,
`getComponentTree()` (alias `componentTree()`), and `registerComponent(name, options?)`.
Collectors start paused and activate on `start()`; `dispose()` stops collection and disconnects the
bridge.

`InspectorOptions`: `target?` (an object exposing a component tree, registry, or register method),
optional `timeline`, `performance`, `signalInspector`, `bridge`, and `componentRegistry` overrides.

### Component tree

```ts
import {
  createComponentRegistry,
  getComponentRegistry,
  getComponentTree,
  registerComponent,
  unregisterComponent,
  clearComponentTree,
  resetComponentTree,
} from '@jobet1995/devtools';
```

| Export                        | Description                                                              |
| ----------------------------- | ------------------------------------------------------------------------ |
| `createComponentRegistry()`   | Creates an isolated registry                                             |
| `getComponentRegistry()`      | Returns the shared registry used by global helpers                       |
| `registerComponent(...)`      | Registers `(name, options?)` or `{ name, ...options }`; returns a handle |
| `unregisterComponent(target)` | Removes a component by handle or id                                      |
| `getComponentTree(registry?)` | Returns a `ComponentTreeNode` snapshot or `null`                         |
| `clearComponentTree()`        | Clears the shared registry                                               |
| `resetComponentTree()`        | Resets the shared registry instance                                      |

`ComponentRegistry` offers `register`, `unregister`, `getTree`, `snapshot`, `clear`, and `size`.
`ComponentNodeHandle` exposes `id`, `name`, `addChild`/`registerChild`, `update({ name? })`, and
`unmount()`/`dispose()`. `ComponentTreeNode` is `{ id, name, children }`.
`ComponentRegistrationOptions` supports `id?`, `parent?` (handle/id/`null`), `parentId?`, and
`children?` (`(string | NamedComponentOptions)[]`).

### Signal inspector

```ts
import {
  createSignalInspector,
  registerSignal,
  trackSignal,
  unregisterSignal,
  clearSignalRegistry,
  getRegisteredSignals,
} from '@jobet1995/devtools';
```

`createSignalInspector(options?)` accepts `{ enabled?, initialSignals?, includeGlobal? }` and returns
a `SignalInspector` with `enabled`, `snapshot()`, `register` (alias `track`), `unregister(target)`,
`subscribe(listener)`, `setEnabled(enabled)`, and `clear()`. Global helpers operate on the shared
registry.

`SignalLike<T>` accepts a getter function, a `[getter, setter, ...]` signal tuple, an object with
`get()`, or `{ value }`. Registering returns a `SignalHandle` (`id`, `name`, `snapshot()`,
`update({ name?, dependencies? })`, `unregister()`/`dispose()`). `SignalSnapshot` contains `id`,
`name?`, `value`, and optional metadata. `registerSignal(signal, optionsOrName?)` and
`trackSignal` register signals; `unregisterSignal(target)` removes one; `clearSignalRegistry()`
clears all; `getRegisteredSignals()` returns current snapshots.

### Timeline, performance, bridge

- `createTimeline(options?)` with `{ enabled? = true, limit?, now? }` returns a `Timeline`:
  `enabled`, `record(event | (type, details?))`, `entries`/`events`/`filter(filter?)`,
  `subscribe(listener)`, `clear()`, `setEnabled(enabled)`. Events are `{ type, timestamp, details? }`
  kept in chronological order; filters accept a type string/RegExp/list, or
  `{ type?, since?, until?, predicate? }`, or a predicate function.
- `createPerformanceMonitor(options?)` with `{ enabled? = true, now?, limit? }` returns a
  `PerformanceMonitor`: `enabled`, `record(label, durationMs)`, `mark(name)`,
  `measure(label, startMark?, endMark?)`, `average(label?)`, `snapshot()`, `clear()`,
  `setEnabled(enabled)`. Samples are `{ label, durationMs }`; `measure` accepts a numeric duration
  or mark names (including the label itself).
- `createDevtoolsBridge(options?)` with `{ onConnect?, onDisconnect? }` returns a `DevtoolsBridge`:
  `connected`, `connect()`, `disconnect()`, `emit(type, payload?)` or `emit({ type, payload? })`,
  `on(type, listener)` (returns unsubscribe), and `off(type, listener)`. Messages are delivered only
  while connected; wildcard `*` listeners receive `{ type, payload }`. Listener errors are ignored.

## Usage

```ts
import { createInspector } from '@jobet1995/devtools';

const inspector = createInspector();
const component = inspector.registerComponent('Counter');
inspector.performance.mark('update-start');
inspector.timeline.record('signal', { name: 'count' });
console.log(inspector.getComponentTree());
component.unmount();
inspector.dispose();
```

## See also

- [Capability map](/guide/capabilities)
- [Runtime DOM API](/api/runtime-dom)
