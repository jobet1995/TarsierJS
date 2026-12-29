// Language-server facade for Tarsier.js documents.
import {
  compileSfc,
  parseSfc,
  parseSourceFile,
  type CompilerDiagnostic,
  type SfcDescriptor,
} from '@jobet1995/compiler';
import type {
  CompletionItem,
  DocumentSymbol,
  LanguageServer,
  LanguageServerOptions,
  Location,
  Position,
  Range,
  TextDocument,
} from './language-server-types.js';

// ---------------------------------------------------------------------------
// Lightweight structural view of the TypeScript AST returned by the compiler.
// Keeping this local avoids a runtime dependency on the TypeScript package.
// ---------------------------------------------------------------------------

interface AstNode {
  readonly kind: number;
  readonly pos: number;
  readonly end: number;
  getStart(sourceFile?: unknown): number;
  getEnd(): number;
  getText(sourceFile?: unknown): string;
  getChildren(sourceFile?: unknown): readonly AstNode[];
  readonly [property: string]: unknown;
}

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

const KIND_IDENTIFIER = 80;
const KIND_ARROW_FUNCTION = 220;
const KIND_FUNCTION_EXPRESSION = 219;
const KIND_VARIABLE_STATEMENT = 244;
const KIND_VARIABLE_DECLARATION = 261;
const KIND_FUNCTION_DECLARATION = 263;
const KIND_CLASS_DECLARATION = 264;
const KIND_INTERFACE_DECLARATION = 265;
const KIND_TYPE_ALIAS_DECLARATION = 266;
const KIND_IMPORT_DECLARATION = 273;
const KIND_NAMESPACE_IMPORT = 275;
const KIND_IMPORT_SPECIFIER = 277;
const KIND_EXPORT_ASSIGNMENT = 278;
const KIND_JSX_ELEMENT = 285;
const KIND_JSX_SELF_CLOSING_ELEMENT = 286;

function asAstNode(value: unknown): AstNode | null {
  if (typeof value !== 'object' || value === null) return null;
  const candidate = value as { kind?: unknown; getStart?: unknown; getText?: unknown };
  if (
    typeof candidate.kind !== 'number' ||
    typeof candidate.getStart !== 'function' ||
    typeof candidate.getText !== 'function'
  ) {
    return null;
  }
  return value as AstNode;
}

function nodeProperty(node: AstNode, name: string): AstNode | null {
  return asAstNode(node[name]);
}

function nodeArray(node: AstNode, name: string): readonly AstNode[] {
  const value = node[name];
  if (!Array.isArray(value)) return [];
  const result: AstNode[] = [];
  for (const item of value) {
    const child = asAstNode(item);
    if (child !== null) result.push(child);
  }
  return result;
}

function nodeText(node: AstNode, sourceFile: AstNode): string {
  if (typeof node['text'] === 'string') return node['text'];
  return node.getText(sourceFile);
}

function nodeStart(node: AstNode, sourceFile: AstNode): number {
  return node.getStart(sourceFile);
}

function childrenOf(node: AstNode, sourceFile: AstNode): readonly AstNode[] {
  return node.getChildren(sourceFile);
}

function containsJsx(node: AstNode, sourceFile: AstNode): boolean {
  if (node.kind === KIND_JSX_ELEMENT || node.kind === KIND_JSX_SELF_CLOSING_ELEMENT) {
    return true;
  }
  for (const child of childrenOf(node, sourceFile)) {
    if (containsJsx(child, sourceFile)) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Position helpers
// ---------------------------------------------------------------------------

interface LineIndex {
  readonly starts: readonly number[];
  readonly text: string;
}

function createLineIndex(text: string): LineIndex {
  const starts: number[] = [0];
  for (let index = 0; index < text.length; index += 1) {
    if (text.charCodeAt(index) === 10) starts.push(index + 1);
  }
  return { starts, text };
}

function offsetToPosition(index: LineIndex, offset: number): Position {
  const clamped = Math.max(0, Math.min(offset, index.text.length));
  let low = 0;
  let high = index.starts.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if ((index.starts[mid] ?? 0) <= clamped) low = mid;
    else high = mid - 1;
  }
  const lineStart = index.starts[low] ?? 0;
  return { line: low, character: clamped - lineStart };
}

function positionToOffset(index: LineIndex, position: Position): number {
  const line = Math.max(0, Math.min(position.line, index.starts.length - 1));
  const lineStart = index.starts[line] ?? 0;
  const nextLineStart = index.starts[line + 1] ?? index.text.length;
  let lineEnd = nextLineStart;
  if (lineEnd > lineStart && index.text.charCodeAt(lineEnd - 1) === 10) lineEnd -= 1;
  if (lineEnd > lineStart && index.text.charCodeAt(lineEnd - 1) === 13) lineEnd -= 1;
  const character = Math.max(0, Math.min(position.character, lineEnd - lineStart));
  return Math.min(lineStart + character, index.text.length);
}

function makeRange(index: LineIndex, start: number, end: number): Range {
  const safeStart = Math.max(0, Math.min(start, end));
  return {
    start: offsetToPosition(index, safeStart),
    end: offsetToPosition(index, Math.max(safeStart, end)),
  };
}

function zeroRange(): Range {
  const position: Position = { line: 0, character: 0 };
  return { start: position, end: position };
}

function readPosition(value: Position | undefined): Position {
  if (value === undefined) return { line: 0, character: 0 };
  const alternate = value as unknown as { line?: unknown; character?: unknown; column?: unknown };
  const line = typeof alternate.line === 'number' ? alternate.line : 0;
  let character = typeof alternate.character === 'number' ? alternate.character : 0;
  if (typeof alternate.character !== 'number' && typeof alternate.column === 'number') {
    character = alternate.column;
  }
  return { line, character };
}

function wordAtOffset(text: string, offset: number): string | null {
  const isWord = (character: string): boolean => /[A-Za-z0-9_$]/.test(character);
  if (text.length === 0) return null;
  let probe = Math.max(0, Math.min(offset, text.length));
  if (probe < text.length && !isWord(text.charAt(probe))) {
    const current = text.charAt(probe);
    if (
      (current === '<' || current === '>') &&
      probe + 1 < text.length &&
      isWord(text.charAt(probe + 1))
    ) {
      probe += 1;
    } else if (probe > 0 && isWord(text.charAt(probe - 1))) {
      probe -= 1;
    } else {
      return null;
    }
  } else if (probe >= text.length) {
    if (probe > 0 && isWord(text.charAt(probe - 1))) probe -= 1;
    else return null;
  }
  let start = probe;
  while (start > 0 && isWord(text.charAt(start - 1))) start -= 1;
  let end = probe + 1;
  while (end < text.length && isWord(text.charAt(end))) end += 1;
  const word = text.slice(start, end);
  if (word.length === 0 || /^[0-9]/.test(word)) return null;
  return word;
}

// ---------------------------------------------------------------------------
// Document analysis
// ---------------------------------------------------------------------------

interface ImportBinding {
  readonly localName: string;
  readonly importedName: string;
  readonly specifier: string;
}

interface DeclarationInfo {
  readonly name: string;
  readonly range: Range;
  readonly selectionRange: Range;
  readonly isDefault: boolean;
}

interface AnalysisResult {
  readonly symbols: readonly DocumentSymbol[];
  readonly declarations: ReadonlyMap<string, DeclarationInfo>;
  readonly imports: ReadonlyMap<string, ImportBinding>;
  readonly defaultSymbolName: string | null;
  readonly styleOffset: number | null;
  readonly descriptor: SfcDescriptor | null;
}

interface DocumentKindInfo {
  readonly isTrs: boolean;
  readonly isTrx: boolean;
  readonly isTrc: boolean;
  readonly isMarkdown: boolean;
  readonly parseFileName: string;
}

function documentKind(document: TextDocument): DocumentKindInfo {
  const lower = document.uri.toLowerCase();
  const isTrs = document.languageId === 'tarsier' || lower.endsWith('.trs');
  const isTrx = lower.endsWith('.trx');
  const isTrc = lower.endsWith('.trc');
  const isMarkdown =
    document.languageId === 'markdown' || lower.endsWith('.trm') || lower.endsWith('.md');

  let parseFileName = document.uri;
  if (isTrs) {
    if (!lower.endsWith('.trs')) parseFileName = `${document.uri}.trs`;
  } else if (isTrx) {
    parseFileName = document.uri;
  } else if (isTrc) {
    parseFileName = document.uri;
  } else if (document.languageId === 'typescriptreact') {
    if (!lower.endsWith('.tsx') && !lower.endsWith('.jsx')) {
      parseFileName = `${document.uri}.tsx`;
    }
  } else if (document.languageId === 'typescript') {
    if (!lower.endsWith('.ts') && !lower.endsWith('.tsx')) {
      parseFileName = `${document.uri}.ts`;
    }
  } else if (isMarkdown) {
    parseFileName = document.uri;
  }

  return { isTrs, isTrx, isTrc, isMarkdown, parseFileName };
}

function messageFromRaw(message: RawDiagnosticMessage | string | undefined): string {
  if (typeof message === 'string') return message;
  if (message === undefined) return 'Unknown TypeScript diagnostic';
  const head = messageFromRaw(message.messageText);
  if (Array.isArray(message.next) && message.next.length > 0) {
    const rest = message.next.map((item) => messageFromRaw(item)).join(' ');
    return `${head} ${rest}`;
  }
  return head;
}

function severityForCategory(category: number | undefined): CompilerDiagnostic['severity'] {
  if (category === 0) return 'warning';
  if (category === 1 || category === undefined) return 'error';
  return 'info';
}

function withDiagnosticLocation(
  diagnostic: CompilerDiagnostic,
  start: number | undefined,
  length: number | undefined,
): CompilerDiagnostic {
  if (start === undefined) return diagnostic;
  if (length === undefined) return { ...diagnostic, start };
  return { ...diagnostic, start, length };
}

function collectParseDiagnostics(
  source: string,
  parseFileName: string,
  displayFileName: string,
): CompilerDiagnostic[] {
  const sourceFile = parseSourceFile(source, parseFileName) as unknown as {
    readonly parseDiagnostics?: readonly RawDiagnostic[];
  };
  const rawDiagnostics = sourceFile.parseDiagnostics ?? [];
  const diagnostics: CompilerDiagnostic[] = [];
  for (const raw of rawDiagnostics) {
    const base: CompilerDiagnostic = {
      severity: severityForCategory(raw.category),
      code: `TS${typeof raw.code === 'number' || typeof raw.code === 'string' ? String(raw.code) : '0'}`,
      message: messageFromRaw(raw.messageText),
      fileName: displayFileName,
    };
    diagnostics.push(withDiagnosticLocation(base, raw.start, raw.length));
  }
  return diagnostics;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function diagnosticFromError(error: unknown, fileName: string, source: string): CompilerDiagnostic {
  const message = errorMessage(error);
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
    const markerIndex = source.indexOf('@style');
    if (markerIndex >= 0) {
      start = markerIndex;
      length = 6;
    }
  }

  const base: CompilerDiagnostic = {
    severity: 'error',
    code,
    message,
    fileName,
  };
  return withDiagnosticLocation(base, start, length);
}

function analyzeDocument(document: TextDocument): AnalysisResult {
  const kind = documentKind(document);
  const lineIndex = createLineIndex(document.text);

  if (kind.isMarkdown) {
    return {
      symbols: [],
      declarations: new Map<string, DeclarationInfo>(),
      imports: new Map<string, ImportBinding>(),
      defaultSymbolName: null,
      styleOffset: null,
      descriptor: null,
    };
  }

  let code = document.text;
  let descriptor: SfcDescriptor | null = null;
  if (kind.isTrs) {
    try {
      descriptor = parseSfc(document.text, document.uri);
      code = descriptor.code;
    } catch {
      descriptor = null;
      code = document.text;
    }
  }

  let sourceFile: AstNode | null = null;
  try {
    sourceFile = parseSourceFile(code, kind.parseFileName) as unknown as AstNode;
  } catch {
    sourceFile = null;
  }

  const symbols: DocumentSymbol[] = [];
  const declarations = new Map<string, DeclarationInfo>();
  const imports = new Map<string, ImportBinding>();
  let defaultSymbolName: string | null = null;

  const addSymbol = (
    symbol: DocumentSymbol,
    declarationName: string | null,
    isDefault: boolean,
  ): void => {
    symbols.push(symbol);
    if (declarationName !== null) {
      declarations.set(declarationName, {
        name: declarationName,
        range: symbol.range,
        selectionRange: symbol.selectionRange,
        isDefault,
      });
      if (isDefault) defaultSymbolName = declarationName;
    }
  };

  const getRangeForOffsets = (start: number, end: number): Range =>
    makeRange(lineIndex, start, end);

  if (sourceFile !== null) {
    const statements = nodeArray(sourceFile, 'statements');
    for (const statement of statements) {
      if (statement.kind === KIND_IMPORT_DECLARATION) {
        const specifierNode = nodeProperty(statement, 'moduleSpecifier');
        const specifier =
          specifierNode === null
            ? ''
            : nodeText(specifierNode, sourceFile).replace(/^['"]|['"]$/g, '');
        const clause = nodeProperty(statement, 'importClause');
        if (clause !== null) {
          const defaultName = nodeProperty(clause, 'name');
          if (defaultName !== null) {
            const localName = nodeText(defaultName, sourceFile);
            imports.set(localName, {
              localName,
              importedName: 'default',
              specifier,
            });
          }
          const namedBindings = nodeProperty(clause, 'namedBindings');
          if (namedBindings !== null) {
            if (namedBindings.kind === KIND_NAMESPACE_IMPORT) {
              const nameNode = nodeProperty(namedBindings, 'name');
              if (nameNode !== null) {
                const localName = nodeText(nameNode, sourceFile);
                imports.set(localName, {
                  localName,
                  importedName: '*',
                  specifier,
                });
              }
            } else {
              const elements = nodeArray(namedBindings, 'elements');
              for (const element of elements) {
                if (element.kind !== KIND_IMPORT_SPECIFIER) continue;
                const nameNode = nodeProperty(element, 'name');
                if (nameNode === null) continue;
                const propertyNameNode = nodeProperty(element, 'propertyName');
                const localName = nodeText(nameNode, sourceFile);
                const importedName =
                  propertyNameNode === null ? localName : nodeText(propertyNameNode, sourceFile);
                imports.set(localName, { localName, importedName, specifier });
              }
            }
          }
        }
        continue;
      }

      if (statement.kind === KIND_FUNCTION_DECLARATION) {
        const nameNode = nodeProperty(statement, 'name');
        const start = nodeStart(statement, sourceFile);
        const end = statement.end;
        const name = nameNode === null ? 'default' : nodeText(nameNode, sourceFile);
        const nameStart = nameNode === null ? start : nodeStart(nameNode, sourceFile);
        const nameEnd = nameNode === null ? start + name.length : nameNode.end;
        const prefix = code.slice(start, nameStart);
        const isDefault = /\bdefault\b/.test(prefix);
        const body = nodeProperty(statement, 'body');
        const isComponent =
          isDefault || (/^[A-Z]/.test(name) && body !== null && containsJsx(body, sourceFile));
        const symbol: DocumentSymbol = {
          name,
          kind: isComponent ? 'component' : 'function',
          range: getRangeForOffsets(start, end),
          selectionRange: getRangeForOffsets(nameStart, nameEnd),
        };
        addSymbol(symbol, nameNode === null ? null : name, isDefault);
        continue;
      }

      if (statement.kind === KIND_VARIABLE_STATEMENT) {
        const declarationList = nodeProperty(statement, 'declarationList');
        if (declarationList === null) continue;
        const listStart = nodeStart(declarationList, sourceFile);
        const listText = code.slice(listStart, declarationList.end).trimStart();
        const isConst = /^const\b/.test(listText);
        const declarationNodes = nodeArray(declarationList, 'declarations');
        for (const declaration of declarationNodes) {
          if (declaration.kind !== KIND_VARIABLE_DECLARATION) continue;
          const nameNode = nodeProperty(declaration, 'name');
          if (nameNode === null || nameNode.kind !== KIND_IDENTIFIER) continue;
          const name = nodeText(nameNode, sourceFile);
          const initializer = nodeProperty(declaration, 'initializer');
          const isFunctionInitializer =
            initializer !== null &&
            (initializer.kind === KIND_ARROW_FUNCTION ||
              initializer.kind === KIND_FUNCTION_EXPRESSION);
          const isComponent =
            isFunctionInitializer && /^[A-Z]/.test(name) && containsJsx(initializer, sourceFile);
          const kindName: DocumentSymbol['kind'] = isComponent
            ? 'component'
            : isConst
              ? 'const'
              : 'variable';
          const start = nodeStart(statement, sourceFile);
          const end = statement.end;
          const nameStart = nodeStart(nameNode, sourceFile);
          const nameEnd = nameNode.end;
          const prefix = code.slice(start, nameStart);
          const isDefault = /\bdefault\b/.test(prefix);
          const symbol: DocumentSymbol = {
            name,
            kind: kindName,
            range: getRangeForOffsets(start, end),
            selectionRange: getRangeForOffsets(nameStart, nameEnd),
          };
          addSymbol(symbol, name, isDefault);
        }
        continue;
      }

      if (statement.kind === KIND_INTERFACE_DECLARATION) {
        const nameNode = nodeProperty(statement, 'name');
        if (nameNode === null) continue;
        const name = nodeText(nameNode, sourceFile);
        const start = nodeStart(statement, sourceFile);
        const nameStart = nodeStart(nameNode, sourceFile);
        const symbol: DocumentSymbol = {
          name,
          kind: 'interface',
          range: getRangeForOffsets(start, statement.end),
          selectionRange: getRangeForOffsets(nameStart, nameNode.end),
        };
        addSymbol(symbol, name, false);
        continue;
      }

      if (statement.kind === KIND_TYPE_ALIAS_DECLARATION) {
        const nameNode = nodeProperty(statement, 'name');
        if (nameNode === null) continue;
        const name = nodeText(nameNode, sourceFile);
        const start = nodeStart(statement, sourceFile);
        const nameStart = nodeStart(nameNode, sourceFile);
        const symbol: DocumentSymbol = {
          name,
          kind: 'type',
          range: getRangeForOffsets(start, statement.end),
          selectionRange: getRangeForOffsets(nameStart, nameNode.end),
        };
        addSymbol(symbol, name, false);
        continue;
      }

      if (statement.kind === KIND_CLASS_DECLARATION) {
        const nameNode = nodeProperty(statement, 'name');
        if (nameNode === null) continue;
        const name = nodeText(nameNode, sourceFile);
        const start = nodeStart(statement, sourceFile);
        const nameStart = nodeStart(nameNode, sourceFile);
        const prefix = code.slice(start, nameStart);
        const isDefault = /\bdefault\b/.test(prefix);
        const symbol: DocumentSymbol = {
          name,
          kind: 'class',
          range: getRangeForOffsets(start, statement.end),
          selectionRange: getRangeForOffsets(nameStart, nameNode.end),
        };
        addSymbol(symbol, name, isDefault);
        continue;
      }

      if (statement.kind === KIND_EXPORT_ASSIGNMENT) {
        const expression = nodeProperty(statement, 'expression');
        if (
          expression !== null &&
          (expression.kind === KIND_ARROW_FUNCTION || expression.kind === KIND_FUNCTION_EXPRESSION)
        ) {
          const start = nodeStart(statement, sourceFile);
          const isComponent = containsJsx(expression, sourceFile);
          const symbol: DocumentSymbol = {
            name: 'default',
            kind: isComponent ? 'component' : 'function',
            range: getRangeForOffsets(start, statement.end),
            selectionRange: getRangeForOffsets(start, start + 7),
          };
          addSymbol(symbol, 'default', true);
        }
      }
    }
  }

  if (sourceFile !== null) {
    const collectNestedDeclarations = (node: AstNode): void => {
      for (const child of childrenOf(node, sourceFile)) {
        if (
          child.kind === KIND_FUNCTION_DECLARATION ||
          child.kind === KIND_CLASS_DECLARATION ||
          child.kind === KIND_VARIABLE_DECLARATION
        ) {
          const nameNode = nodeProperty(child, 'name');
          if (nameNode !== null && nameNode.kind === KIND_IDENTIFIER) {
            const name = nodeText(nameNode, sourceFile);
            if (!declarations.has(name)) {
              const start = nodeStart(child, sourceFile);
              const nameStart = nodeStart(nameNode, sourceFile);
              declarations.set(name, {
                name,
                range: getRangeForOffsets(start, child.end),
                selectionRange: getRangeForOffsets(nameStart, nameNode.end),
                isDefault: false,
              });
            }
          }
        }
        collectNestedDeclarations(child);
      }
    };
    collectNestedDeclarations(sourceFile);
  }

  let styleOffset: number | null = null;
  if (descriptor?.style != null) {
    const style = descriptor.style;
    const markerIndex = document.text.indexOf('@style', descriptor.code.length);
    const markerStart = markerIndex >= 0 ? markerIndex : descriptor.code.length;
    styleOffset = markerIndex >= 0 ? markerIndex : style.loc.start;
    const detail = style.mode === 'global' ? 'global' : 'scoped';
    const markerEnd = Math.min(document.text.length, markerStart + 6);
    const symbol: DocumentSymbol = {
      name: '@style',
      kind: 'style',
      detail,
      range: getRangeForOffsets(markerStart, style.loc.end),
      selectionRange: getRangeForOffsets(markerStart, markerEnd),
    };
    symbols.push(symbol);
  }

  return {
    symbols,
    declarations,
    imports,
    defaultSymbolName,
    styleOffset,
    descriptor,
  };
}

// ---------------------------------------------------------------------------
// Diagnostics
// ---------------------------------------------------------------------------

function diagnoseDocument(document: TextDocument): readonly CompilerDiagnostic[] {
  const kind = documentKind(document);
  if (kind.isMarkdown) return [];

  if (kind.isTrs) {
    let descriptor: SfcDescriptor;
    try {
      descriptor = parseSfc(document.text, document.uri);
    } catch (error) {
      return [diagnosticFromError(error, document.uri, document.text)];
    }

    const diagnostics = collectParseDiagnostics(descriptor.code, kind.parseFileName, document.uri);

    try {
      compileSfc(document.text, { fileName: document.uri });
    } catch (error) {
      const diagnostic = diagnosticFromError(error, document.uri, document.text);
      const alreadyReported = diagnostics.some(
        (item) => item.message === diagnostic.message && item.code === diagnostic.code,
      );
      if (!alreadyReported) diagnostics.push(diagnostic);
    }
    return diagnostics;
  }

  return collectParseDiagnostics(document.text, kind.parseFileName, document.uri);
}

// ---------------------------------------------------------------------------
// Completions
// ---------------------------------------------------------------------------

interface ModuleCompletion {
  readonly label: string;
  readonly detail: string;
}

const TARSIER_MODULES: readonly ModuleCompletion[] = [
  { label: '@jobet1995/core', detail: 'Tarsier.js core runtime and application APIs' },
  { label: '@jobet1995/core/jsx-runtime', detail: 'Automatic JSX runtime' },
  { label: '@jobet1995/core/jsx-dev-runtime', detail: 'Development JSX runtime' },
  { label: '@jobet1995/reactivity', detail: 'Fine-grained reactive primitives' },
  { label: '@jobet1995/runtime-dom', detail: 'Direct DOM renderer' },
  { label: '@jobet1995/compiler', detail: 'TypeScript compiler API pipeline' },
  { label: '@jobet1995/compiler/vite', detail: 'Vite compiler plugin' },
  { label: '@jobet1995/router', detail: 'Client-side router' },
  { label: '@jobet1995/testing', detail: 'Component testing helpers' },
  { label: '@jobet1995/devtools', detail: 'Framework inspection tools' },
  { label: '@jobet1995/cli', detail: 'Project CLI helpers' },
  { label: '@jobet1995/language-server', detail: 'Editor tooling facade' },
  { label: '@jobet1995/content', detail: 'Markdown content collections' },
  { label: '@jobet1995/data', detail: 'REST and GraphQL clients' },
  { label: '@jobet1995/forms', detail: 'Typed form state and validation' },
  { label: '@jobet1995/i18n', detail: 'Internationalization' },
  { label: '@jobet1995/head', detail: 'Document head management' },
  { label: '@jobet1995/server', detail: 'Platform-neutral server APIs' },
  { label: '@jobet1995/auth', detail: 'Authentication and sessions' },
  { label: '@jobet1995/store', detail: 'Reactive stores' },
  { label: '@jobet1995/realtime', detail: 'Realtime clients' },
  { label: '@jobet1995/config', detail: 'Typed environment configuration' },
  { label: '@jobet1995/server-renderer', detail: 'Server-side rendering' },
  { label: '@jobet1995/ui', detail: 'Headless UI primitives' },
  { label: '@jobet1995/motion', detail: 'Motion primitives' },
  { label: '@jobet1995/image', detail: 'Image component and optimizer' },
  { label: '@jobet1995/pwa', detail: 'PWA manifest and service worker' },
  { label: '@jobet1995/adapters', detail: 'Host adapters' },
];

const HTML_TAGS: readonly string[] = [
  'a',
  'article',
  'aside',
  'button',
  'div',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'img',
  'input',
  'label',
  'li',
  'main',
  'nav',
  'ol',
  'p',
  'section',
  'select',
  'span',
  'strong',
  'svg',
  'textarea',
  'ul',
];

const JSX_ATTRIBUTES: readonly string[] = [
  'accept',
  'alt',
  'aria-label',
  'autoComplete',
  'autoFocus',
  'checked',
  'class',
  'className',
  'data-',
  'disabled',
  'for',
  'height',
  'href',
  'id',
  'name',
  'onBlur',
  'onChange',
  'onClick',
  'onFocus',
  'onInput',
  'onKeyDown',
  'onKeyUp',
  'onMouseEnter',
  'onMouseLeave',
  'onSubmit',
  'placeholder',
  'readOnly',
  'rel',
  'required',
  'role',
  'src',
  'style',
  'tabIndex',
  'target',
  'title',
  'type',
  'value',
  'width',
];

const CSS_PROPERTIES: readonly string[] = [
  'align-items',
  'background',
  'background-color',
  'border',
  'border-radius',
  'color',
  'cursor',
  'display',
  'flex',
  'flex-direction',
  'font',
  'font-size',
  'font-weight',
  'gap',
  'height',
  'justify-content',
  'line-height',
  'margin',
  'margin-bottom',
  'margin-left',
  'margin-right',
  'margin-top',
  'max-width',
  'min-height',
  'opacity',
  'overflow',
  'padding',
  'padding-bottom',
  'padding-left',
  'padding-right',
  'padding-top',
  'position',
  'text-align',
  'text-decoration',
  'transition',
  'width',
  'z-index',
];

const KEYWORDS: readonly string[] = [
  'const',
  'export default function',
  'function',
  'import',
  'interface',
  'let',
  'return',
  'type',
];

function lineBeforeOffset(text: string, offset: number): string {
  const clamped = Math.max(0, Math.min(offset, text.length));
  const lineStart = text.lastIndexOf('\n', clamped - 1) + 1;
  return text.slice(lineStart, clamped);
}

function importPrefixAt(lineBefore: string): string | null {
  const patterns = [
    /from\s+['"]([^'"]*)$/,
    /import\s+['"]([^'"]*)$/,
    /import\s*\(\s*['"]([^'"]*)$/,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(lineBefore);
    if (match !== null) return match[1] ?? '';
  }
  return null;
}

function completionFromLabel(
  label: string,
  kind: NonNullable<CompletionItem['kind']>,
): CompletionItem {
  return { label, kind };
}

function contextCompletions(
  document: TextDocument,
  analysis: AnalysisResult,
  text: string,
  offset: number,
): CompletionItem[] {
  const line = lineBeforeOffset(text, offset);
  const items: CompletionItem[] = [];
  const kind = documentKind(document);

  // CSS completions inside a @style section.
  const styleLoc = analysis.descriptor?.style?.loc;
  if (kind.isTrs && styleLoc !== undefined && offset >= styleLoc.start) {
    for (const property of CSS_PROPERTIES) {
      items.push({
        label: property,
        kind: 'property',
        insertText: `${property}: ;`,
      });
    }
    return items;
  }

  // Import source completions.
  const importPrefix = importPrefixAt(line);
  if (importPrefix !== null) {
    for (const moduleEntry of TARSIER_MODULES) {
      if (importPrefix.length === 0 || moduleEntry.label.startsWith(importPrefix)) {
        items.push({
          label: moduleEntry.label,
          kind: 'module',
          detail: moduleEntry.detail,
          insertText: moduleEntry.label,
        });
      }
    }
    if (items.length > 0) return items;
  }

  // @style section completions for .trs documents.
  if (kind.isTrs) {
    const trimmed = line.trimStart();
    const sectionCandidates = ['@style', '@style global'];
    for (const section of sectionCandidates) {
      if (trimmed.length === 0 || section.startsWith(trimmed)) {
        items.push({
          label: section,
          kind: 'section',
          insertText: section,
          detail: section === '@style' ? 'Scoped style section' : 'Global style section',
        });
      }
    }
  }

  // JSX tag completions.
  const tagMatch = /<\s*([A-Za-z][A-Za-z0-9_.]*)?$/.exec(line);
  if (tagMatch !== null) {
    const prefix = tagMatch[1] ?? '';
    for (const tag of HTML_TAGS) {
      if (prefix.length === 0 || tag.startsWith(prefix)) {
        items.push(completionFromLabel(tag, 'tag'));
      }
    }
    const componentNames = new Set<string>();
    for (const symbol of analysis.symbols) {
      if (symbol.kind === 'component') componentNames.add(symbol.name);
    }
    for (const declarationName of analysis.declarations.keys()) {
      if (/^[A-Z]/.test(declarationName)) componentNames.add(declarationName);
    }
    for (const binding of analysis.imports.values()) {
      if (/^[A-Z]/.test(binding.localName)) componentNames.add(binding.localName);
    }
    for (const componentName of componentNames) {
      if (prefix.length === 0 || componentName.startsWith(prefix)) {
        items.push(completionFromLabel(componentName, 'component'));
      }
    }
    if (items.length > 0) return dedupeCompletions(items);
  }

  // JSX attribute completions inside an opening tag (including multi-line tags).
  const textBefore = text.slice(0, offset);
  const lastLt = textBefore.lastIndexOf('<');
  const lastGt = textBefore.lastIndexOf('>');
  if (lastLt > lastGt && lastLt >= 0) {
    const segment = textBefore.slice(lastLt + 1);
    if (!segment.startsWith('/')) {
      const firstWhitespace = segment.search(/\s/);
      if (firstWhitespace >= 0) {
        const rest = segment.slice(firstWhitespace);
        const endsWithWhitespace = /\s$/.test(rest);
        const currentToken = endsWithWhitespace ? '' : (rest.split(/\s+/).pop() ?? '');
        if (
          !currentToken.includes('=') &&
          !currentToken.includes('"') &&
          !currentToken.includes("'")
        ) {
          const attributePrefix = currentToken;
          for (const attribute of JSX_ATTRIBUTES) {
            if (attributePrefix.length === 0 || attribute.startsWith(attributePrefix)) {
              items.push(completionFromLabel(attribute, 'attribute'));
            }
          }
          if (items.length > 0) return items;
        }
      }
    }
  }

  // General fallback completions: document symbols, imported bindings, and keywords.
  for (const symbol of analysis.symbols) {
    if (symbol.kind === 'style') continue;
    items.push(
      completionFromLabel(symbol.name, symbol.kind === 'component' ? 'component' : 'symbol'),
    );
  }
  for (const declarationName of analysis.declarations.keys()) {
    if (!analysis.symbols.some((symbol) => symbol.name === declarationName)) {
      items.push(completionFromLabel(declarationName, 'symbol'));
    }
  }
  for (const binding of analysis.imports.values()) {
    items.push(completionFromLabel(binding.localName, 'symbol'));
  }
  for (const keyword of KEYWORDS) {
    items.push(completionFromLabel(keyword, 'keyword'));
  }
  return dedupeCompletions(items);
}

function dedupeCompletions(items: readonly CompletionItem[]): CompletionItem[] {
  const seen = new Set<string>();
  const result: CompletionItem[] = [];
  for (const item of items) {
    if (seen.has(item.label)) continue;
    seen.add(item.label);
    result.push(item);
  }
  return result;
}

// ---------------------------------------------------------------------------
// Go-to-definition helpers
// ---------------------------------------------------------------------------

function normalizeUriSlashes(uri: string): string {
  return uri.replace(/\\/g, '/');
}

function joinPlainPath(directory: string, relative: string): string {
  const separator = directory.includes('\\') && !directory.includes('/') ? '\\' : '/';
  const baseParts = directory.split(/[\\/]/);
  const relativeParts = relative.split(/[\\/]/);
  for (const part of relativeParts) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      if (baseParts.length > 0) baseParts.pop();
      continue;
    }
    baseParts.push(part);
  }
  return baseParts.join(separator);
}

function resolveRelativeUris(baseUri: string, specifier: string): readonly string[] {
  const extensions = ['', '.trs', '.trx', '.tsx', '.ts', '.jsx', '.js'];
  const candidates: string[] = [];

  if (baseUri.includes('://')) {
    try {
      const resolved = new URL(specifier, baseUri).toString();
      for (const extension of extensions) {
        candidates.push(`${resolved}${extension}`);
      }
      for (const extension of ['.trs', '.trx', '.tsx', '.ts']) {
        candidates.push(`${resolved}/index${extension}`);
      }
      return candidates;
    } catch {
      // Fall through to plain path handling.
    }
  }

  const separatorIndex = Math.max(baseUri.lastIndexOf('/'), baseUri.lastIndexOf('\\'));
  const directory = separatorIndex >= 0 ? baseUri.slice(0, separatorIndex) : '.';
  const joined = joinPlainPath(directory, specifier);
  for (const extension of extensions) candidates.push(`${joined}${extension}`);
  for (const extension of ['.trs', '.trx', '.tsx', '.ts']) {
    candidates.push(joinPlainPath(joined, `index${extension}`));
  }
  return candidates;
}

// ---------------------------------------------------------------------------
// Server implementation
// ---------------------------------------------------------------------------

export function createLanguageServer(options?: LanguageServerOptions): LanguageServer {
  const documents = new Map<string, TextDocument>();
  const diagnosticsCache = new Map<string, readonly CompilerDiagnostic[]>();
  let disposed = false;
  void options;

  const lineIndexOf = (text: string): LineIndex => createLineIndex(text);

  const findOpenDocumentForCandidates = (candidates: readonly string[]): TextDocument | null => {
    for (const candidate of candidates) {
      const direct = documents.get(candidate);
      if (direct !== undefined) return direct;
      const normalizedCandidate = normalizeUriSlashes(candidate);
      for (const document of documents.values()) {
        if (normalizeUriSlashes(document.uri) === normalizedCandidate) return document;
      }
    }
    return null;
  };

  const resolveDocumentInput = (documentOrUri: TextDocument | string): TextDocument | null => {
    if (typeof documentOrUri === 'string') return documents.get(documentOrUri) ?? null;
    return documentOrUri;
  };

  const diagnoseFor = (document: TextDocument): readonly CompilerDiagnostic[] => {
    if (disposed) return [];
    return diagnoseDocument(document);
  };

  const diagnose = ((documentOrUri: TextDocument | string): readonly CompilerDiagnostic[] => {
    if (typeof documentOrUri === 'string') {
      const stored = documents.get(documentOrUri);
      if (stored === undefined) return [];
      const result = diagnoseFor(stored);
      diagnosticsCache.set(stored.uri, result);
      return result;
    }
    return diagnoseFor(documentOrUri);
  }) as LanguageServer['diagnose'];

  const openDocument = (document: TextDocument): void => {
    if (disposed) return;
    documents.set(document.uri, document);
    diagnosticsCache.set(document.uri, diagnoseFor(document));
  };

  const changeDocument = ((
    uriOrDocument: string | TextDocument,
    textOrDocument?: string | TextDocument,
  ): void => {
    if (disposed) return;
    if (typeof uriOrDocument === 'string') {
      const existing = documents.get(uriOrDocument);
      let nextText = existing?.text ?? '';
      let nextLanguageId: TextDocument['languageId'] = existing?.languageId ?? 'typescript';
      if (typeof textOrDocument === 'string') {
        nextText = textOrDocument;
      } else if (typeof textOrDocument === 'object' && textOrDocument !== null) {
        nextText = textOrDocument.text;
        nextLanguageId = textOrDocument.languageId;
      }
      const nextDocument: TextDocument = {
        uri: uriOrDocument,
        languageId: nextLanguageId,
        text: nextText,
      };
      documents.set(uriOrDocument, nextDocument);
      diagnosticsCache.set(uriOrDocument, diagnoseFor(nextDocument));
      return;
    }
    const uri = uriOrDocument.uri;
    const nextDocument: TextDocument =
      typeof textOrDocument === 'string'
        ? { uri, languageId: uriOrDocument.languageId, text: textOrDocument }
        : uriOrDocument;
    documents.set(uri, nextDocument);
    diagnosticsCache.set(uri, diagnoseFor(nextDocument));
  }) as LanguageServer['changeDocument'];

  const closeDocument = (uri: string): void => {
    documents.delete(uri);
    diagnosticsCache.delete(uri);
  };

  const getDocument = (uri: string): TextDocument | undefined => documents.get(uri);

  const getDiagnostics = (uri: string): readonly CompilerDiagnostic[] => {
    const cached = diagnosticsCache.get(uri);
    if (cached !== undefined) return cached;
    const stored = documents.get(uri);
    if (stored === undefined) return [];
    return diagnoseFor(stored);
  };

  const complete = ((
    documentOrUri: TextDocument | string,
    positionInput?: Position,
  ): readonly CompletionItem[] => {
    if (disposed) return [];
    const document = resolveDocumentInput(documentOrUri);
    if (document === null) return [];
    const index = lineIndexOf(document.text);
    const normalizedPosition = readPosition(positionInput);
    const offset =
      positionInput === undefined
        ? document.text.length
        : positionToOffset(index, normalizedPosition);
    const analysis = analyzeDocument(document);
    return contextCompletions(document, analysis, document.text, offset);
  }) as LanguageServer['complete'];

  const documentSymbols = ((documentOrUri: TextDocument | string): readonly DocumentSymbol[] => {
    if (disposed) return [];
    const document = resolveDocumentInput(documentOrUri);
    if (document === null) return [];
    return analyzeDocument(document).symbols;
  }) as LanguageServer['documentSymbols'];

  const definition = ((
    documentOrUri: TextDocument | string,
    positionInput: Position,
  ): Location | null => {
    if (disposed) return null;
    const document = resolveDocumentInput(documentOrUri);
    if (document === null) return null;
    const index = lineIndexOf(document.text);
    const offset = positionToOffset(index, readPosition(positionInput));
    const analysis = analyzeDocument(document);

    // Resolve local declarations in the current document first.
    const word = wordAtOffset(document.text, offset);
    if (word !== null) {
      const localDeclaration = analysis.declarations.get(word);
      if (localDeclaration !== undefined) {
        return { uri: document.uri, range: localDeclaration.selectionRange };
      }

      const imported = analysis.imports.get(word);
      if (imported !== undefined && imported.specifier.startsWith('.')) {
        const candidates = resolveRelativeUris(document.uri, imported.specifier);
        const targetDocument = findOpenDocumentForCandidates(candidates);
        if (targetDocument !== null) {
          const targetAnalysis = analyzeDocument(targetDocument);
          let targetDeclaration: DeclarationInfo | undefined;
          if (imported.importedName === 'default') {
            const defaultName = targetAnalysis.defaultSymbolName;
            targetDeclaration =
              defaultName !== null ? targetAnalysis.declarations.get(defaultName) : undefined;
            if (targetDeclaration === undefined) {
              const firstComponent = targetAnalysis.symbols.find(
                (symbol) => symbol.kind === 'component',
              );
              if (firstComponent !== undefined) {
                return {
                  uri: targetDocument.uri,
                  range: firstComponent.selectionRange,
                };
              }
            }
          } else {
            targetDeclaration = targetAnalysis.declarations.get(imported.importedName);
          }
          if (targetDeclaration !== undefined) {
            return { uri: targetDocument.uri, range: targetDeclaration.selectionRange };
          }
          return { uri: targetDocument.uri, range: zeroRange() };
        }
        const firstCandidate = candidates[0];
        if (firstCandidate !== undefined) {
          return { uri: firstCandidate, range: zeroRange() };
        }
      }
    }

    // Resolve the module specifier itself when the cursor is inside an import path.
    const lineStart = document.text.lastIndexOf('\n', offset - 1) + 1;
    const lineEndIndex = document.text.indexOf('\n', offset);
    const lineEnd = lineEndIndex === -1 ? document.text.length : lineEndIndex;
    const lineText = document.text.slice(lineStart, lineEnd);
    const specifierMatch = /(?:from\s+|import\s*\(\s*|import\s+)(['"])([^'"]+)\1/.exec(lineText);
    if (specifierMatch !== null) {
      const specifier = specifierMatch[2] ?? '';
      if (specifier.startsWith('.')) {
        const candidates = resolveRelativeUris(document.uri, specifier);
        const targetDocument = findOpenDocumentForCandidates(candidates);
        if (targetDocument !== null) {
          return { uri: targetDocument.uri, range: zeroRange() };
        }
        const firstCandidate = candidates[0];
        if (firstCandidate !== undefined) {
          return { uri: firstCandidate, range: zeroRange() };
        }
      }
    }

    return null;
  }) as LanguageServer['definition'];

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    documents.clear();
    diagnosticsCache.clear();
  };

  const server: LanguageServer = {
    openDocument,
    changeDocument,
    closeDocument,
    open: openDocument,
    change: changeDocument as LanguageServer['change'],
    close: closeDocument,
    getDocument,
    diagnose,
    getDiagnostics,
    complete,
    getCompletions: complete as LanguageServer['getCompletions'],
    documentSymbols,
    getDocumentSymbols: documentSymbols as LanguageServer['getDocumentSymbols'],
    definition,
    goToDefinition: definition,
    getDefinition: definition as LanguageServer['getDefinition'],
    dispose,
  };

  return server;
}
