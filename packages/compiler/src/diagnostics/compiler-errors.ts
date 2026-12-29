// Compiler diagnostic types and formatting placeholder.
// TODO(Phase 2): map TypeScript diagnostics and Tarsier-specific errors into a
// stable diagnostic format.

/** Severity of a compiler diagnostic. */
export type DiagnosticSeverity = 'error' | 'warning' | 'info';

/** A single compiler diagnostic. */
export interface CompilerDiagnostic {
  readonly severity: DiagnosticSeverity;
  readonly code: string;
  readonly message: string;
  readonly fileName?: string;
  readonly start?: number;
  readonly length?: number;
}

/**
 * Formats a diagnostic for terminal output.
 *
 * @throws Error until the Phase 2 compiler is implemented.
 */
export function formatDiagnostic(diagnostic: CompilerDiagnostic): string {
  void diagnostic;
  throw new Error('@tarsier/compiler: formatDiagnostic() is not implemented yet.');
}
