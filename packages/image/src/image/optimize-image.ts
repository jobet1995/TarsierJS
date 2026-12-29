// Deterministic build-time image optimization planner.
//
// Real encoding requires an optional native encoder backend (for example
// sharp or squoosh) which is intentionally not bundled. This module performs
// the platform-neutral planning half of the pipeline: option validation,
// responsive variant descriptors, content-hashed output filenames, and
// deterministic srcset generation from the source path and options.
import type { ImageFormat, ImageOptimizerOptions, ImageTransformResult } from './image-types.js';

const SUPPORTED_FORMATS: readonly ImageFormat[] = ['avif', 'webp', 'png', 'jpg'];
const DEFAULT_WIDTHS: readonly number[] = [320, 640, 960, 1280, 1920];
const DEFAULT_QUALITY = 80;

const manifestRegistry = new Map<string, ImageTransformResult>();

interface SourceInfo {
  readonly directory: string;
  readonly stem: string;
  readonly originalFormat: ImageFormat;
  readonly cleanSource: string;
  readonly dimensions: { readonly width: number; readonly height: number } | null;
}

function fail(message: string): never {
  throw new Error(`@tarsierjs/image: optimizeImage(): ${message}`);
}

function formatFromExtension(extension: string): ImageFormat {
  if (extension === 'png') return 'png';
  if (extension === 'webp') return 'webp';
  if (extension === 'avif') return 'avif';
  if (extension === 'jpg' || extension === 'jpeg') return 'jpg';
  return 'jpg';
}

function parseDimensions(source: string): { width: number; height: number } | null {
  const queryMatch = /[?&]w=(\d+)[^#]*?[?&]h=(\d+)/i.exec(source);
  if (queryMatch !== null) {
    const width = Number(queryMatch[1]);
    const height = Number(queryMatch[2]);
    if (Number.isInteger(width) && Number.isInteger(height) && width > 0 && height > 0) {
      return { width, height };
    }
  }
  const nameMatch = /(?:^|[^0-9])(\d{2,5})x(\d{2,5})(?:[^0-9]|$)/.exec(source);
  if (nameMatch !== null) {
    const width = Number(nameMatch[1]);
    const height = Number(nameMatch[2]);
    if (Number.isInteger(width) && Number.isInteger(height) && width > 0 && height > 0) {
      return { width, height };
    }
  }
  return null;
}

function parseSource(source: string): SourceInfo {
  if (typeof source !== 'string' || source.trim().length === 0) {
    fail('source must be a non-empty image path or URL.');
  }
  const trimmed = source.trim();
  const queryIndex = trimmed.search(/[?#]/);
  const cleanSource = queryIndex === -1 ? trimmed : trimmed.slice(0, queryIndex);
  const slashIndex = cleanSource.lastIndexOf('/');
  const directory = slashIndex === -1 ? '' : cleanSource.slice(0, slashIndex + 1);
  const fileName = slashIndex === -1 ? cleanSource : cleanSource.slice(slashIndex + 1);
  if (fileName.length === 0) {
    fail('source must include a file name.');
  }
  const dotIndex = fileName.lastIndexOf('.');
  const stem = dotIndex > 0 ? fileName.slice(0, dotIndex) : fileName;
  const extension = dotIndex > 0 ? fileName.slice(dotIndex + 1).toLowerCase() : '';
  if (stem.length === 0) {
    fail('source must include a file name.');
  }
  return {
    directory,
    stem,
    originalFormat: formatFromExtension(extension),
    cleanSource,
    dimensions: parseDimensions(trimmed),
  };
}

function normalizeFormats(
  formats: readonly ImageFormat[] | undefined,
  originalFormat: ImageFormat,
): readonly ImageFormat[] {
  const input =
    formats === undefined ? (['avif', 'webp', originalFormat] as readonly ImageFormat[]) : formats;
  if (!Array.isArray(input)) {
    fail('"formats" must be an array of image formats.');
  }
  if (input.length === 0) {
    fail('"formats" must contain at least one of "avif", "webp", "png", or "jpg".');
  }
  const result: ImageFormat[] = [];
  for (const rawFormat of input) {
    const format: unknown = rawFormat;
    if (typeof format !== 'string' || !(SUPPORTED_FORMATS as readonly string[]).includes(format)) {
      fail(
        `unsupported format ${JSON.stringify(format)}; expected one of ${SUPPORTED_FORMATS.map((entry) => `"${entry}"`).join(', ')}.`,
      );
    }
    const supported = format as ImageFormat;
    if (!result.includes(supported)) result.push(supported);
  }
  return result;
}

function normalizeWidths(widths: readonly number[] | undefined): readonly number[] {
  const input = widths === undefined ? DEFAULT_WIDTHS : widths;
  if (!Array.isArray(input)) {
    fail('"widths" must be an array of positive integer pixel widths.');
  }
  if (input.length === 0) {
    fail('"widths" must contain at least one positive integer width.');
  }
  const unique = new Set<number>();
  for (const width of input) {
    if (
      typeof width !== 'number' ||
      !Number.isFinite(width) ||
      !Number.isInteger(width) ||
      width <= 0
    ) {
      fail(`invalid width ${JSON.stringify(width)}; widths must be positive integers.`);
    }
    unique.add(width);
  }
  return [...unique].sort((left, right) => left - right);
}

function normalizeQuality(quality: number | undefined): number {
  if (quality === undefined) return DEFAULT_QUALITY;
  if (typeof quality !== 'number' || !Number.isFinite(quality) || quality < 1 || quality > 100) {
    fail(`invalid quality ${JSON.stringify(quality)}; quality must be between 1 and 100.`);
  }
  return Math.round(quality);
}

function hashString(input: string): string {
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  const mask = 0xffffffffffffffffn;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= BigInt(input.charCodeAt(index));
    hash = (hash * prime) & mask;
  }
  return hash.toString(16).padStart(16, '0').slice(0, 12);
}

function variantUrl(
  source: SourceInfo,
  format: ImageFormat,
  width: number,
  quality: number,
): string {
  const hash = hashString(`${source.cleanSource}|${format}|${width}|${quality}`);
  return `${source.directory}${source.stem}-${width}.${hash}.${format}`;
}

/**
 * Plans responsive variants for one local image.
 *
 * The result is deterministic for a given source and options: each variant URL
 * carries a content hash derived from the source path, format, width, and
 * quality, and `srcset` lists every requested format/width combination.
 * Intrinsic height is proportional when the source name/query declares
 * dimensions; otherwise it falls back to a square planning placeholder until
 * an encoder supplies real metadata.
 */
export async function optimizeImage(
  source: string,
  options?: ImageOptimizerOptions,
): Promise<ImageTransformResult> {
  const info = parseSource(source);
  const formats = normalizeFormats(options?.formats, info.originalFormat);
  const widths = normalizeWidths(options?.widths);
  const quality = normalizeQuality(options?.quality);
  const maxWidth = widths[widths.length - 1];
  if (maxWidth === undefined) {
    fail('"widths" must contain at least one positive integer width.');
  }
  const fallbackFormat = formats.includes(info.originalFormat)
    ? info.originalFormat
    : (formats[formats.length - 1] ?? info.originalFormat);

  const srcsetEntries: string[] = [];
  for (const format of formats) {
    for (const width of widths) {
      srcsetEntries.push(`${variantUrl(info, format, width, quality)} ${width}w`);
    }
  }

  const height =
    info.dimensions === null
      ? maxWidth
      : Math.max(1, Math.round((info.dimensions.height / info.dimensions.width) * maxWidth));

  const result: ImageTransformResult = {
    src: variantUrl(info, fallbackFormat, maxWidth, quality),
    srcset: srcsetEntries.join(', '),
    width: maxWidth,
    height,
  };
  manifestRegistry.set(trimmedSourceKey(source), result);
  return result;
}

function trimmedSourceKey(source: string): string {
  return source.trim();
}

/** Internal helper used by the `Image` component to resolve optimized assets. */
export function getOptimizedImage(source: string): ImageTransformResult | undefined {
  return manifestRegistry.get(source.trim());
}
