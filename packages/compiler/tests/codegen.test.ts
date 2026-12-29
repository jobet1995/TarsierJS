// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { formatDiagnostic, generateCode } from '../src/index.js';

describe('codegen', () => {
  it.todo('prints transformed modules as valid ESM JavaScript');
  it.todo('emits source maps that point back to the original TSX');
  it.todo('formats compiler diagnostics with file and location details');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(typeof generateCode).toBe('function');
    expect(() =>
      formatDiagnostic({ severity: 'error', code: 'TARSIER_PLACEHOLDER', message: 'placeholder' }),
    ).toThrowError(/formatDiagnostic\(\) is not implemented/i);
  });
});
