// @vitest-environment node

import { describe, expect, it } from 'vitest';
import {
  createDevtoolsBridge,
  createInspector,
  createPerformanceMonitor,
  createSignalInspector,
  createTimeline,
  getComponentTree,
} from '../src/index.js';

describe('inspector', () => {
  it.todo('starts and stops all devtools collectors');
  it.todo('captures the component tree while an application is mounted');
  it.todo('lists live signals with their current values and dependencies');
  it.todo('records timeline events in chronological order');
  it.todo('collects performance samples for renders and effects');
  it.todo('connects and disconnects the devtools bridge');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => createInspector()).toThrowError(/createInspector\(\) is not implemented/i);
    expect(() => getComponentTree()).toThrowError(/component tree inspection is not implemented/i);
    expect(() => createSignalInspector()).toThrowError(/signal inspection is not implemented/i);
    expect(() => createPerformanceMonitor()).toThrowError(
      /performance monitoring is not implemented/i,
    );
    expect(() => createTimeline()).toThrowError(/timeline recording is not implemented/i);
    expect(() => createDevtoolsBridge()).toThrowError(/devtools bridge is not implemented/i);
  });
});
