// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createLanguageServer } from '../src/index.js';

describe('language server', () => {
  it.todo('returns compiler diagnostics for .trs documents');
  it.todo('maps TypeScript/.tsx diagnostics through @tarsier/compiler');
  it.todo('provides completions for @tarsier/* imports and .trs blocks');
  it.todo('supports go-to-definition and document symbols for .trs files');
  it.todo('disposes resources cleanly');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => createLanguageServer()).toThrowError(
      /createLanguageServer\(\) is not implemented/i,
    );
    expect(() => createLanguageServer({ workspaceRoot: '/tmp/app' })).toThrowError(
      /createLanguageServer\(\) is not implemented/i,
    );
  });
});
