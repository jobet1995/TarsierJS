// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { formatDiagnostic, generateCode, parseSourceFile } from '../src/index.js';

describe('codegen', () => {
  it('prints transformed modules as valid ESM JavaScript', () => {
    const sourceFile = parseSourceFile(
      [
        'interface Props { label: string }',
        'export default function Badge(props: Props) {',
        '  return <span>{props.label}</span>;',
        '}',
      ].join('\n'),
      'Badge.tsx',
    );

    const code = generateCode(sourceFile);

    expect(code).toContain('@tarsierjs/core/jsx-runtime');
    expect(code).toContain('export default function Badge');
    expect(code).not.toContain('interface Props');
    expect(code).not.toContain('<span>');
  });

  it('emits source maps that point back to the original TSX', () => {
    const sourceFile = parseSourceFile(
      'export const App = () => <div id="app">Hello</div>;',
      'App.tsx',
    );
    const code = generateCode(sourceFile);
    const marker = code.match(/sourceMappingURL=data:application\/json;base64,([^\s]+)/);

    expect(marker).not.toBeNull();
    const decoded = JSON.parse(Buffer.from(marker?.[1] ?? '', 'base64').toString('utf8')) as {
      version: number;
      sources: string[];
      mappings: string;
    };

    expect(decoded.version).toBe(3);
    expect(decoded.sources).toContain('App.tsx');
    expect(decoded.mappings.length).toBeGreaterThan(0);
  });

  it('formats compiler diagnostics with file and location details', () => {
    expect(
      formatDiagnostic({
        severity: 'error',
        code: 'TARSIER_DEFAULT_EXPORT',
        message: 'Missing default export',
        fileName: 'Component.trs',
        start: 12,
        length: 4,
      }),
    ).toBe('error TARSIER_DEFAULT_EXPORT: Missing default export at Component.trs:12+4');

    expect(formatDiagnostic({ severity: 'warning', code: 'W001', message: 'Plain warning' })).toBe(
      'warning W001: Plain warning',
    );
  });
});
