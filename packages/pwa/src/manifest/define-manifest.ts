// Web App Manifest validation and normalization.
import type { ManifestDisplay, ManifestIcon, WebManifest } from './manifest-types.js';

const DISPLAY_MODES: readonly ManifestDisplay[] = [
  'fullscreen',
  'standalone',
  'minimal-ui',
  'browser',
];

const ICON_PURPOSES = ['any', 'maskable', 'monochrome'] as const;

type IconPurpose = (typeof ICON_PURPOSES)[number];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function fail(message: string): never {
  throw new Error(`@jobet1995/pwa: defineManifest(): ${message}`);
}

function requireString(record: Record<string, unknown>, key: string, alias?: string): string {
  let value = record[key];
  if ((typeof value !== 'string' || value.trim().length === 0) && alias !== undefined) {
    const aliasValue = record[alias];
    if (typeof aliasValue === 'string' && aliasValue.trim().length > 0) {
      value = aliasValue;
    }
  }
  const label = alias === undefined ? `"${key}"` : `"${key}" (${alias})`;
  if (typeof value !== 'string' || value.trim().length === 0) {
    fail(`${label} is required and must be a non-empty string.`);
  }
  return value.trim();
}

function optionalString(
  record: Record<string, unknown>,
  key: string,
  alias?: string,
): string | undefined {
  let value = record[key];
  if (value === undefined && alias !== undefined) {
    value = record[alias];
  }
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    fail(`"${key}" must be a string when provided.`);
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeSizes(value: unknown, index: number): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    fail(
      `icons[${index}].sizes is required and must be a non-empty string such as "192x192 512x512" or "any".`,
    );
  }
  const tokens = value.trim().split(/\s+/);
  const normalized: string[] = [];
  for (const token of tokens) {
    if (token.toLowerCase() === 'any') {
      normalized.push('any');
      continue;
    }
    const match = /^(\d+)x(\d+)$/i.exec(token);
    if (match === null) {
      fail(
        `icons[${index}].sizes contains invalid size "${token}"; expected "any" or "<width>x<height>" such as "192x192" or "512x512".`,
      );
    }
    const width = Number(match[1]);
    const height = Number(match[2]);
    if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
      fail(
        `icons[${index}].sizes contains invalid dimensions "${token}"; icon sizes must be positive integers.`,
      );
    }
    normalized.push(`${width}x${height}`);
  }
  return normalized.join(' ');
}

function normalizeIcon(value: unknown, index: number): ManifestIcon {
  if (!isRecord(value)) {
    fail(`icons[${index}] must be an object with "src" and "sizes".`);
  }
  const srcValue = value['src'];
  if (typeof srcValue !== 'string' || srcValue.trim().length === 0) {
    fail(`icons[${index}].src is required and must be a non-empty string.`);
  }
  const sizes = normalizeSizes(value['sizes'], index);

  let type: string | undefined;
  const typeValue = value['type'];
  if (typeValue !== undefined) {
    if (typeof typeValue !== 'string' || typeValue.trim().length === 0) {
      fail(`icons[${index}].type must be a non-empty string when provided.`);
    }
    type = typeValue.trim();
  }

  let purpose: IconPurpose | undefined;
  const purposeValue = value['purpose'];
  if (purposeValue !== undefined) {
    if (
      typeof purposeValue !== 'string' ||
      !(ICON_PURPOSES as readonly string[]).includes(purposeValue)
    ) {
      fail(
        `icons[${index}].purpose must be one of ${ICON_PURPOSES.map((entry) => `"${entry}"`).join(', ')}.`,
      );
    }
    purpose = purposeValue as IconPurpose;
  }

  return {
    src: srcValue.trim(),
    sizes,
    ...(type === undefined ? {} : { type }),
    ...(purpose === undefined ? {} : { purpose }),
  };
}

/**
 * Validates and normalizes a Web App Manifest descriptor.
 *
 * Required fields are `name`, `shortName` (`short_name`), `startUrl`
 * (`start_url`), `display`, and a non-empty `icons` array whose entries each
 * declare a valid `src` and `sizes` value (`"any"` or `<width>x<height>`).
 * The input object is never mutated; trimmed copies are returned.
 */
export function defineManifest(manifest: WebManifest): WebManifest {
  if (!isRecord(manifest)) {
    fail('manifest must be an object.');
  }
  const record = manifest as unknown as Record<string, unknown>;

  const name = requireString(record, 'name');
  const shortName = requireString(record, 'shortName', 'short_name');
  const startUrl = requireString(record, 'startUrl', 'start_url');

  const displayValue = record['display'];
  if (
    typeof displayValue !== 'string' ||
    !(DISPLAY_MODES as readonly string[]).includes(displayValue)
  ) {
    fail(
      `"display" is required and must be one of ${DISPLAY_MODES.map((mode) => `"${mode}"`).join(', ')}.`,
    );
  }
  const display = displayValue as ManifestDisplay;

  const rawIcons = record['icons'];
  if (!Array.isArray(rawIcons) || rawIcons.length === 0) {
    fail(
      '"icons" is required and must be a non-empty array containing at least one icon (for example a "192x192" and "512x512" icon or sizes "any").',
    );
  }
  const icons: ManifestIcon[] = rawIcons.map((icon, index) => normalizeIcon(icon, index));

  const description = optionalString(record, 'description');
  const backgroundColor = optionalString(record, 'backgroundColor', 'background_color');
  const themeColor = optionalString(record, 'themeColor', 'theme_color');

  return {
    name,
    shortName,
    ...(description === undefined ? {} : { description }),
    startUrl,
    display,
    ...(backgroundColor === undefined ? {} : { backgroundColor }),
    ...(themeColor === undefined ? {} : { themeColor }),
    icons,
  };
}
