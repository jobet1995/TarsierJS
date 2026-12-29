// Single-file component parser for `.trs` files.
import type { SfcDescriptor, SfcStyleMode } from './sfc-types.js';

interface MarkerLocation {
  readonly lineStart: number;
  readonly cssStart: number;
  readonly mode: SfcStyleMode;
}

/**
 * Splits a `.trs` file into its TypeScript + JSX module and optional trailing
 * `@style` section.
 */
export function parseSfc(source: string, fileName = 'Component.trs'): SfcDescriptor {
  let marker: MarkerLocation | null = null;
  let lineStart = 0;

  while (lineStart <= source.length) {
    const newlineIndex = source.indexOf('\n', lineStart);
    const lineEnd = newlineIndex === -1 ? source.length : newlineIndex;
    let lineText = source.slice(lineStart, lineEnd);
    if (lineText.endsWith('\r')) lineText = lineText.slice(0, -1);
    const trimmed = lineText.trim();

    if (/^@style\b/.test(trimmed)) {
      if (!lineText.startsWith('@style')) {
        throw new Error(`${fileName}: @style marker must start at column 0.`);
      }
      if (!/^@style(?:\s+global)?\s*$/.test(lineText)) {
        throw new Error(
          `${fileName}: invalid @style marker "${trimmed}"; use "@style" or "@style global".`,
        );
      }
      if (marker !== null) {
        throw new Error(
          `${fileName}: multiple @style sections are not allowed; a .trs file can have only one trailing @style section.`,
        );
      }
      marker = {
        lineStart,
        cssStart: newlineIndex === -1 ? source.length : newlineIndex + 1,
        mode: /\bglobal\b/.test(lineText) ? 'global' : 'scoped',
      };
    }

    if (newlineIndex === -1) break;
    lineStart = newlineIndex + 1;
  }

  if (marker === null) {
    return { fileName, code: source, style: null };
  }

  const code = source.slice(0, marker.lineStart).replace(/(?:\r?\n)+$/, '');
  const content = source.slice(marker.cssStart);
  return {
    fileName,
    code,
    style: {
      content,
      mode: marker.mode,
      loc: { start: marker.cssStart, end: source.length },
    },
  };
}
