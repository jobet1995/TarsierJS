// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { generateComponent, generateProject } from '../src/index.js';

describe('generators', () => {
  it.todo('copies the selected project template into the target directory');
  it.todo('replaces the package name in generated template files');
  it.todo('creates a typed .trs single-file component from a PascalCase name');
  it.todo('refuses to overwrite an existing file or directory');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() =>
      generateProject({ name: 'my-app', directory: 'my-app', template: 'basic' }),
    ).toThrowError(/project generation is not implemented/i);
    expect(() => generateComponent({ name: 'Counter', directory: 'src/components' })).toThrowError(
      /component generation is not implemented/i,
    );
  });
});
