// `tarsier check` command: parses project sources with the Tarsier compiler.
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import {
  compileSfc,
  formatDiagnostic,
  parseSfc,
  parseSourceFile,
  type CompilerDiagnostic,
} from '@jobet1995/compiler';
import { parseArguments } from '../utilities/arguments.js';
import { createLogger } from '../utilities/logger.js';

const USAGE = `Usage: tarsier check [directory] [options]

Parse project TypeScript and Tarsier files and report compiler diagnostics.

Options:
      --root <directory>  Project directory (default: current directory)
      --json              Print diagnostics as JSON
  -h, --help              Show this help message`;

const CHECK_EXTENSIONS = new Set(['.ts', '.tsx', '.trs', '.trx', '.trc']);
const SKIPPED_DIRECTORIES = new Set([
  'node_modules',
  'dist',
  '.git',
  '.vite',
  'coverage',
  '.turbo',
  '.next',
]);

interface RawDiagnosticMessage {
  readonly messageText?: string | RawDiagnosticMessage;
  readonly next?: readonly RawDiagnosticMessage[];
}

interface RawDiagnostic {
  readonly start?: number;
  readonly length?: number;
  readonly code?: number | string;
  readonly category?: number;
  readonly messageText?: string | RawDiagnosticMessage;
}

function flattenMessage(message: RawDiagnosticMessage | string | undefined): string {
  if (typeof message === 'string') return message;
  if (message === undefined) return 'Unknown TypeScript diagnostic';
  const head = flattenMessage(message.messageText);
  if (Array.isArray(message.next) && message.next.length > 0) {
    return `${head} ${message.next.map((item) => flattenMessage(item)).join(' ')}`;
  }
  return head;
}

function collectParseDiagnostics(
  source: string,
  parseFileName: string,
  displayFileName: string,
): CompilerDiagnostic[] {
  const sourceFile = parseSourceFile(source, parseFileName) as unknown as {
    readonly parseDiagnostics?: readonly RawDiagnostic[];
  };
  const diagnostics: CompilerDiagnostic[] = [];
  for (const raw of sourceFile.parseDiagnostics ?? []) {
    const severity: CompilerDiagnostic['severity'] =
      raw.category === 0
        ? 'warning'
        : raw.category === 1 || raw.category === undefined
          ? 'error'
          : 'info';
    const base: CompilerDiagnostic = {
      severity,
      code: `TS${typeof raw.code === 'number' || typeof raw.code === 'string' ? String(raw.code) : '0'}`,
      message: flattenMessage(raw.messageText),
      fileName: displayFileName,
    };
    if (typeof raw.start === 'number') {
      if (typeof raw.length === 'number') {
        diagnostics.push({ ...base, start: raw.start, length: raw.length });
      } else {
        diagnostics.push({ ...base, start: raw.start });
      }
    } else {
      diagnostics.push(base);
    }
  }
  return diagnostics;
}

function diagnosticFromError(
  error: unknown,
  displayFileName: string,
  source: string,
): CompilerDiagnostic {
  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();
  let code = 'TARSIER_COMPILE_ERROR';
  let start: number | undefined;
  let length: number | undefined;
  if (lower.includes('default export')) {
    code = 'TARSIER_DEFAULT_EXPORT';
    start = 0;
    length = 0;
  } else if (lower.includes('@style') || lower.includes('column 0')) {
    code = 'TARSIER_SFC_SYNTAX';
    const marker = source.indexOf('@style');
    if (marker >= 0) {
      start = marker;
      length = 6;
    }
  }
  const base: CompilerDiagnostic = {
    severity: 'error',
    code,
    message,
    fileName: displayFileName,
  };
  if (start !== undefined) {
    return length !== undefined ? { ...base, start, length } : { ...base, start };
  }
  return base;
}

async function collectFiles(directory: string, files: string[]): Promise<void> {
  const entries = await readdir(directory, { withFileTypes: true });
  entries.sort((left, right) => left.name.localeCompare(right.name));
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (SKIPPED_DIRECTORIES.has(entry.name)) continue;
      await collectFiles(path.join(directory, entry.name), files);
    } else if (entry.isFile()) {
      const extension = path.extname(entry.name).toLowerCase();
      if (CHECK_EXTENSIONS.has(extension)) files.push(path.join(directory, entry.name));
    }
  }
}

async function checkFile(filePath: string, root: string): Promise<readonly CompilerDiagnostic[]> {
  const displayName = path.relative(root, filePath) || path.basename(filePath);
  const extension = path.extname(filePath).toLowerCase();
  const source = await readFile(filePath, 'utf8');

  if (extension === '.trs') {
    let code: string;
    try {
      code = parseSfc(source, displayName).code;
    } catch (error) {
      return [diagnosticFromError(error, displayName, source)];
    }
    const diagnostics = collectParseDiagnostics(code, filePath, displayName);
    try {
      compileSfc(source, { fileName: displayName });
    } catch (error) {
      const diagnostic = diagnosticFromError(error, displayName, source);
      if (
        !diagnostics.some(
          (item) => item.code === diagnostic.code && item.message === diagnostic.message,
        )
      ) {
        diagnostics.push(diagnostic);
      }
    }
    return diagnostics;
  }

  return collectParseDiagnostics(source, filePath, displayName);
}

/**
 * Runs the `check` command with raw CLI arguments (excluding the command name).
 */
export async function checkCommand(args: readonly string[], cwd = process.cwd()): Promise<void> {
  const parsed = parseArguments(args, {
    valueFlags: ['root'],
    booleanFlags: ['help', 'json'],
    aliases: { h: 'help' },
  });
  const logger = createLogger('check');

  if (parsed.booleans.has('help')) {
    console.log(USAGE);
    return;
  }

  const rootArgument = parsed.values.get('root') ?? parsed.positionals[0] ?? '.';
  if (parsed.positionals.length > 1) {
    throw new Error(`Unexpected extra argument "${parsed.positionals[1] ?? ''}".`);
  }
  const root = path.resolve(cwd, rootArgument);

  let rootInfo;
  try {
    rootInfo = await stat(root);
  } catch {
    throw new Error(`Check target "${root}" does not exist.`);
  }
  if (!rootInfo.isDirectory()) {
    throw new Error(`Check target "${root}" is not a directory.`);
  }

  const files: string[] = [];
  await collectFiles(root, files);

  if (files.length === 0) {
    logger.warn(`No TypeScript or Tarsier source files found in ${root}.`);
    return;
  }

  const diagnostics: CompilerDiagnostic[] = [];
  for (const filePath of files) {
    const fileDiagnostics = await checkFile(filePath, root);
    diagnostics.push(...fileDiagnostics);
  }

  const errorCount = diagnostics.filter((diagnostic) => diagnostic.severity === 'error').length;
  const warningCount = diagnostics.filter((diagnostic) => diagnostic.severity === 'warning').length;

  if (parsed.booleans.has('json')) {
    console.log(JSON.stringify(diagnostics, null, 2));
  } else {
    for (const diagnostic of diagnostics) {
      logger.error(formatDiagnostic(diagnostic));
    }
  }

  if (errorCount > 0) {
    throw new Error(`Check failed with ${errorCount} error(s) across ${files.length} file(s).`);
  }
  if (warningCount > 0) {
    logger.warn(`Checked ${files.length} file(s) with ${warningCount} warning(s).`);
  } else {
    logger.success(`Checked ${files.length} file(s); no errors found.`);
  }
}
