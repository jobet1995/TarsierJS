// Browser entry point for the Dashboard example.
import { createApp } from '@tarsier/core';
import { createRenderer } from '@tarsier/runtime-dom';
import { App } from './app';

const container = document.getElementById('root');

if (container !== null) {
  // TODO(Phase 1): this composition is the intended public bootstrap, but
  // `createRenderer()` and `createApp()` are placeholders that currently throw
  // "not implemented" errors at runtime.
  createApp(App, { renderer: createRenderer(), container }).mount();
}
