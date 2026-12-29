// Logger abstraction placeholder for CLI output.

/** Minimal logger used by CLI commands. */
export interface Logger {
  info(message: string): void;
  success(message: string): void;
  warn(message: string): void;
  error(message: string): void;
}

/**
 * Creates a scoped logger for a CLI module.
 *
 * @throws Error until the Phase 3 CLI is implemented.
 */
export function createLogger(scope: string): Logger {
  void scope;
  throw new Error('@tarsier/cli: createLogger() is not implemented yet.');
}
