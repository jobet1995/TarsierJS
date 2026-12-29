import { tarsierCompilerPlugin } from '@tarsier/compiler/vite';
import { defineConfig } from 'vite';

// Vite configuration for the Dashboard example.
// Each example owns its application configuration and consumes workspace
// packages through the local npm workspace links.
//
// TODO(Phase 2): `tarsierCompilerPlugin()` is a placeholder that throws a
// "not implemented" error when Vite loads this file. Until the compiler lands,
// `npm run dev` and `npm run build` in this example fail loudly and
// intentionally.
export default defineConfig({
  plugins: [tarsierCompilerPlugin()],
});
