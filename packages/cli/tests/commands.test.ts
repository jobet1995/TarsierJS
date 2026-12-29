// @vitest-environment node

import { describe, expect, it } from 'vitest';
import {
  buildCommand,
  checkCommand,
  createCommand,
  devCommand,
  generateCommand,
  previewCommand,
  runCli,
} from '../src/index.js';

describe('commands', () => {
  it.todo('dispatches create, dev, build, preview, check, and generate');
  it.todo('prints usage information for unknown commands');
  it.todo('returns a non-zero exit code when a command fails');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => runCli(['dev'])).toThrowError(/CLI is not implemented/i);
    expect(() => createCommand(['my-app'])).toThrowError(/"create" command is not implemented/i);
    expect(() => devCommand([])).toThrowError(/"dev" command is not implemented/i);
    expect(() => buildCommand([])).toThrowError(/"build" command is not implemented/i);
    expect(() => previewCommand([])).toThrowError(/"preview" command is not implemented/i);
    expect(() => checkCommand([])).toThrowError(/"check" command is not implemented/i);
    expect(() => generateCommand(['component'])).toThrowError(
      /"generate" command is not implemented/i,
    );
  });
});
