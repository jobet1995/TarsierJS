#!/usr/bin/env node
// Executable entry point for the `tarsier` CLI (package `bin` -> dist/cli.js).
//
// Command parsing and dispatch are intentionally not implemented yet (Phase 3).
// Running the binary currently reports the placeholder error and exits with
// code 1 instead of pretending to succeed.
import { runCli } from './index.js';

async function main(): Promise<void> {
  const exitCode = await runCli(process.argv.slice(2));
  process.exitCode = exitCode;
}

void main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
