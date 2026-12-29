// Logger abstraction for CLI output.

/** Minimal logger used by CLI commands. */
export interface Logger {
  info(message: string): void;
  success(message: string): void;
  warn(message: string): void;
  error(message: string): void;
}

/** Creates a scoped logger for a CLI module. */
export function createLogger(scope: string): Logger {
  const prefix = `[${scope}]`;
  return {
    info(message: string): void {
      console.log(`${prefix} ${message}`);
    },
    success(message: string): void {
      console.log(`${prefix} ${message}`);
    },
    warn(message: string): void {
      console.warn(`${prefix} ${message}`);
    },
    error(message: string): void {
      console.error(`${prefix} ${message}`);
    },
  };
}
