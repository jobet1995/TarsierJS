// Compiler diagnostic types and formatting.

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

/** Formats a diagnostic for terminal output. */
export function formatDiagnostic(diagnostic: CompilerDiagnostic): string {
  const location =
    diagnostic.fileName !== undefined
      ? ` at ${diagnostic.fileName}${diagnostic.start !== undefined ? `:${diagnostic.start}` : ''}${
          diagnostic.length !== undefined ? `+${diagnostic.length}` : ''
        }`
      : '';
  return `${diagnostic.severity} ${diagnostic.code}: ${diagnostic.message}${location}`;
}
