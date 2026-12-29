// @vitest-environment node

import { createSignal } from '@jobet1995/reactivity';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  clearComponentTree,
  clearSignalRegistry,
  createComponentRegistry,
  createDevtoolsBridge,
  createInspector,
  createPerformanceMonitor,
  createSignalInspector,
  createTimeline,
  getComponentTree,
  registerComponent,
  registerSignal,
  unregisterComponent,
} from '../src/index.js';

afterEach(() => {
  clearComponentTree();
  clearSignalRegistry();
});

describe('inspector', () => {
  it('starts and stops all devtools collectors', () => {
    const inspector = createInspector();
    const timeline = inspector.getTimeline();
    const performance = inspector.getPerformanceMonitor();

    expect(inspector.running).toBe(false);
    expect(inspector.timeline).toBe(timeline);
    expect(inspector.performance).toBe(performance);
    expect(inspector.signals).toBe(inspector.signalInspector);
    expect(inspector.getPerformance()).toBe(performance);
    expect(inspector.getSignals()).toBe(inspector.signals);

    timeline.record({ type: 'before', timestamp: 1 });
    performance.record('render', 10);
    expect(timeline.entries()).toEqual([]);
    expect(performance.snapshot()).toEqual([]);

    inspector.start();
    inspector.start();
    expect(inspector.running).toBe(true);
    expect(timeline.enabled).toBe(true);
    expect(performance.enabled).toBe(true);
    expect(inspector.signals.enabled).toBe(true);

    timeline.record({ type: 'during', timestamp: 2 });
    performance.record('render', 10);
    expect(timeline.entries().map((event) => event.type)).toEqual(['during']);
    expect(performance.snapshot()).toEqual([{ label: 'render', durationMs: 10 }]);

    inspector.stop();
    inspector.stop();
    expect(inspector.running).toBe(false);
    timeline.record({ type: 'after', timestamp: 3 });
    performance.record('effect', 5);
    expect(timeline.entries().map((event) => event.type)).toEqual(['during']);
    expect(performance.snapshot()).toEqual([{ label: 'render', durationMs: 10 }]);
  });

  it('captures the component tree while an application is mounted', () => {
    expect(getComponentTree()).toBeNull();

    const app = registerComponent('App', { id: 'app' });
    const header = app.addChild('Header', { id: 'header' });
    header.addChild('Logo', { id: 'logo' });
    app.addChild('Main', { id: 'main' });

    expect(getComponentTree()).toEqual({
      id: 'app',
      name: 'App',
      children: [
        { id: 'header', name: 'Header', children: [{ id: 'logo', name: 'Logo', children: [] }] },
        { id: 'main', name: 'Main', children: [] },
      ],
    });

    header.update({ name: 'SiteHeader' });
    expect(getComponentTree()?.children[0]?.name).toBe('SiteHeader');

    header.unmount();
    expect(getComponentTree()).toEqual({
      id: 'app',
      name: 'App',
      children: [{ id: 'main', name: 'Main', children: [] }],
    });

    unregisterComponent(app);
    expect(getComponentTree()).toBeNull();

    const registry = createComponentRegistry();
    const root = registry.register({ name: 'Root', id: 'root' });
    root.registerChild('Child', { id: 'child' });
    expect(registry.size()).toBe(2);
    expect(registry.getTree()?.children.map((child) => child.name)).toEqual(['Child']);
    registry.clear();
    expect(registry.snapshot()).toBeNull();
  });

  it('exposes inspector component registration and target snapshots', () => {
    const tree = {
      id: 'custom',
      name: 'Custom',
      children: [],
    };
    const inspector = createInspector({ target: { getComponentTree: () => tree } });
    expect(inspector.getComponentTree()).toEqual(tree);
    expect(inspector.componentTree()).toEqual(tree);

    const handle = inspector.registerComponent('Widget', { id: 'widget' });
    expect(handle.name).toBe('Widget');

    const registry = createComponentRegistry();
    const registryInspector = createInspector({ componentRegistry: registry });
    registryInspector.registerComponent('App', { id: 'app' });
    expect(registryInspector.getComponentTree()?.name).toBe('App');
  });

  it('lists live signals with their current values and dependencies', () => {
    const [count, setCount] = createSignal(0);
    const inspector = createSignalInspector();
    expect(inspector.snapshot()).toEqual([]);

    const handle = inspector.register(count, { name: 'count', dependencies: ['store'] });
    expect(handle.id).toBe('signal-count');
    expect(inspector.snapshot()).toEqual([
      {
        id: 'signal-count',
        name: 'count',
        value: 0,
      },
    ]);
    expect(inspector.snapshot()[0]?.dependencies).toEqual(['store']);
    expect(inspector.snapshot()[0]?.subscriptions).toBe(1);

    setCount(2);
    expect(inspector.snapshot()[0]?.value).toBe(2);

    const listener = vi.fn();
    const unsubscribe = inspector.subscribe(listener);
    setCount(3);
    expect(listener).toHaveBeenCalled();
    expect(listener.mock.calls[0]?.[0]?.[0]?.value).toBe(3);
    unsubscribe();

    handle.update({ name: 'total' });
    expect(inspector.snapshot()[0]?.name).toBe('total');

    handle.unregister();
    expect(inspector.snapshot()).toEqual([]);

    const initialSignal = createSignal('hello', { name: 'greeting' })[0];
    const fromInitial = createSignalInspector([initialSignal]);
    // Name is provided by the signal owner when registering; value is live.
    expect(fromInitial.snapshot()).toHaveLength(1);
    expect(fromInitial.snapshot()[0]?.value).toBe('hello');
  });

  it('tracks globally registered signals and gates disabled inspectors', () => {
    const [value, setValue] = createSignal(1);
    registerSignal(value, { name: 'global-value' });
    const inspector = createSignalInspector();
    expect(inspector.snapshot().some((item) => item.name === 'global-value')).toBe(true);

    const local = createSignalInspector({ enabled: false, includeGlobal: false });
    local.register(value, 'local');
    expect(local.snapshot()).toEqual([]);
    local.setEnabled(true);
    expect(local.snapshot()[0]?.value).toBe(1);
    setValue(5);
    expect(local.snapshot()[0]?.value).toBe(5);
    local.clear();
    expect(local.snapshot()).toEqual([]);
  });

  it('records timeline events in chronological order', () => {
    const timeline = createTimeline();
    timeline.record({ type: 'second', timestamp: 20, details: { value: 2 } });
    timeline.record({ type: 'first', timestamp: 10, details: { value: 1 } });
    timeline.record('third', { value: 3 });

    expect(timeline.entries().map((event) => event.type)).toEqual(['first', 'second', 'third']);
    expect(timeline.entries('first')).toEqual([
      { type: 'first', timestamp: 10, details: { value: 1 } },
    ]);
    expect(timeline.events(/sec/).map((event) => event.type)).toEqual(['second']);
    expect(timeline.filter({ since: 15 }).map((event) => event.type)).toEqual(['second', 'third']);
    expect(timeline.entries((event) => event.details?.value === 3)).toHaveLength(1);

    const listener = vi.fn();
    const unsubscribe = timeline.subscribe(listener);
    timeline.record({ type: 'fourth', timestamp: 30 });
    expect(listener).toHaveBeenCalledWith({ type: 'fourth', timestamp: 30 });
    unsubscribe();
    timeline.record({ type: 'fifth', timestamp: 40 });
    expect(listener).toHaveBeenCalledTimes(1);

    timeline.clear();
    expect(timeline.entries()).toEqual([]);
  });

  it('collects performance samples for renders and effects', () => {
    let time = 100;
    const monitor = createPerformanceMonitor({ now: () => time });
    monitor.record('render', 10);
    monitor.record('render', 20);
    monitor.record('effect', 5);
    expect(monitor.snapshot()).toEqual([
      { label: 'render', durationMs: 10 },
      { label: 'render', durationMs: 20 },
      { label: 'effect', durationMs: 5 },
    ]);
    expect(monitor.average('render')).toBe(15);
    expect(monitor.average()).toBeCloseTo(35 / 3);
    expect(monitor.average('missing')).toBe(0);

    monitor.mark('start');
    time = 112;
    const sample = monitor.measure('update', 'start');
    expect(sample).toEqual({ label: 'update', durationMs: 12 });
    time = 120;
    monitor.mark('end');
    const bounded = monitor.measure('bounded', 'start', 'end');
    expect(bounded.durationMs).toBe(20);

    monitor.clear();
    expect(monitor.snapshot()).toEqual([]);
    expect(monitor.average()).toBe(0);

    monitor.setEnabled(false);
    monitor.record('ignored', 3);
    expect(monitor.snapshot()).toEqual([]);
    monitor.setEnabled(true);
    monitor.record('kept', 3);
    expect(monitor.snapshot()).toEqual([{ label: 'kept', durationMs: 3 }]);
  });

  it('connects and disconnects the devtools bridge', () => {
    const onConnect = vi.fn();
    const onDisconnect = vi.fn();
    const bridge = createDevtoolsBridge({ onConnect, onDisconnect });
    const messages: unknown[] = [];
    const lifecycle: string[] = [];

    expect(bridge.connected).toBe(false);
    const off = bridge.on('message', (payload) => messages.push(payload));
    bridge.on('connect', () => lifecycle.push('connect'));
    bridge.on('disconnect', () => lifecycle.push('disconnect'));

    bridge.emit('message', 'ignored while disconnected');
    expect(messages).toEqual([]);

    bridge.connect();
    bridge.connect();
    expect(bridge.connected).toBe(true);
    expect(onConnect).toHaveBeenCalledTimes(1);
    expect(lifecycle).toEqual(['connect']);

    bridge.emit('message', { value: 1 });
    bridge.emit({ type: 'message', payload: { value: 2 } });
    expect(messages).toEqual([{ value: 1 }, { value: 2 }]);

    off();
    bridge.emit('message', { value: 3 });
    expect(messages).toHaveLength(2);

    const listener = vi.fn();
    bridge.on('message', listener);
    bridge.off('message', listener);
    bridge.emit('message', { value: 4 });
    expect(listener).not.toHaveBeenCalled();

    bridge.disconnect();
    bridge.disconnect();
    expect(bridge.connected).toBe(false);
    expect(onDisconnect).toHaveBeenCalledTimes(1);
    expect(lifecycle).toEqual(['connect', 'disconnect']);

    bridge.emit('message', { value: 5 });
    expect(messages).toHaveLength(2);
  });

  it('disposes inspector panels cleanly', () => {
    const timeline = createTimeline();
    const performance = createPerformanceMonitor();
    const signals = createSignalInspector();
    const bridge = createDevtoolsBridge();
    const inspector = createInspector({ timeline, performance, signalInspector: signals, bridge });
    inspector.start();
    bridge.connect();
    expect(bridge.connected).toBe(true);
    inspector.dispose();
    expect(inspector.running).toBe(false);
    expect(bridge.connected).toBe(false);
  });
});
