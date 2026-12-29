import { tarsierCompilerPlugin } from '@tarsierjs/compiler/vite';
import { defineConfig } from 'vite';

// Vite configuration for the Counter example.
// Each example owns its application configuration and consumes workspace
// packages through the local npm workspace links.
export default defineConfig({
  plugins: [tarsierCompilerPlugin()],
});
