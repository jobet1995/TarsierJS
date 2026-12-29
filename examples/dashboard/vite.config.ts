import { tarsierCompilerPlugin } from '@jobet1995/compiler/vite';
import { defineConfig } from 'vite';

// Vite configuration for the Dashboard example.
// Each example owns its application configuration and consumes workspace
// packages through the local npm workspace links.
export default defineConfig({
  plugins: [tarsierCompilerPlugin()],
});
