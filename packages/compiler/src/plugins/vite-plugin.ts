// Vite plugin for Tarsier.js compilation.
import path from 'node:path';
import type { Plugin } from 'vite';
import { compileModuleText } from '../internal/ts-utils.js';
import { compileSfc } from '../sfc/compile-sfc.js';

/** Options for the Tarsier.js Vite plugin. */
export interface TarsierPluginOptions {
  /** JSX import source. Defaults to "@tarsierjs/core". */
  readonly jsxImportSource?: string;
  /** Emit development runtime calls (`jsxDEV`). */
  readonly development?: boolean;
}

interface RawSourceMap {
  version: number;
  sources: string[];
  names: string[];
  mappings: string;
  file?: string;
  sourceRoot?: string;
  sourcesContent?: (string | null)[];
}

const STYLE_SUFFIX = '?tarsier-style.css';
const JSX_EXTENSIONS = new Set(['.trs', '.trx', '.tsx', '.trc']);

function parseMap(mapText: string | undefined): RawSourceMap | null {
  if (mapText === undefined) return null;
  try {
    return JSON.parse(mapText) as RawSourceMap;
  } catch {
    return null;
  }
}

/** Creates the Tarsier.js Vite plugin. */
export function tarsierCompilerPlugin(options?: TarsierPluginOptions): Plugin {
  const styles = new Map<string, string>();
  let development = options?.development ?? false;
  const jsxImportSource = options?.jsxImportSource ?? '@tarsierjs/core';

  return {
    name: 'tarsier',
    enforce: 'pre',

    configResolved(config) {
      if (options?.development === undefined) {
        development = config.command === 'serve';
      }
    },

    resolveId(source) {
      if (source.endsWith(STYLE_SUFFIX)) return source;
      return null;
    },

    load(id) {
      if (id.endsWith(STYLE_SUFFIX)) {
        const base = id.slice(0, -STYLE_SUFFIX.length);
        return styles.get(base) ?? null;
      }
      return null;
    },

    transform(code, id) {
      if (id.includes('\0') || id.includes('?')) return null;
      if (id.includes('/node_modules/') || id.includes('\\node_modules\\')) return null;

      const extension = path.extname(id).toLowerCase();
      if (!JSX_EXTENSIONS.has(extension)) return null;

      if (extension === '.trs') {
        const result = compileSfc(code, {
          fileName: id,
          dev: development,
          jsxImportSource,
        });
        let output = result.code;
        if (result.css !== null) {
          styles.set(id, result.css);
          output += `\nimport ${JSON.stringify(`${id}${STYLE_SUFFIX}`)};\n`;
        }
        const map = result.map === undefined ? null : (result.map as unknown as RawSourceMap);
        return { code: output, map };
      }

      const result = compileModuleText(code, id, {
        jsxImportSource,
        development,
        sourceMap: true,
        reactive: extension !== '.trc',
      });
      return { code: result.code, map: parseMap(result.mapText) };
    },
  };
}

export default tarsierCompilerPlugin;
