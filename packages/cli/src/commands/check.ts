// `tarsier check` command placeholder.
// TODO(Phase 3): run type-checking and Tarsier-specific diagnostics for an
// application.

/**
 * Runs the `check` command with raw CLI arguments (excluding the command name).
 *
 * @throws Error until the Phase 3 CLI is implemented.
 */
export function checkCommand(args: readonly string[]): Promise<void> {
  void args;
  throw new Error('@tarsier/cli: the "check" command is not implemented yet.');
}
