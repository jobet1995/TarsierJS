// @vitest-environment node
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

interface LanguageContribution {
  id?: string;
  extensions?: string[];
  icon?: { light?: string; dark?: string };
}

interface IconDefinition {
  iconPath?: string;
}

interface IconTheme {
  iconDefinitions?: Record<string, IconDefinition>;
  fileExtensions?: Record<string, string>;
  languageIds?: Record<string, string>;
}

interface ExtensionManifest {
  contributes?: {
    languages?: LanguageContribution[];
    iconThemes?: { path?: string }[];
  };
}

const extensionRoot = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'editors',
  'vscode',
);
const manifest = JSON.parse(
  readFileSync(join(extensionRoot, 'package.json'), 'utf8'),
) as ExtensionManifest;
const themePath = manifest.contributes?.iconThemes?.[0]?.path;
if (typeof themePath !== 'string')
  throw new Error('VS Code extension does not contribute an icon theme');
const theme = JSON.parse(readFileSync(join(extensionRoot, themePath), 'utf8')) as IconTheme;

const expectedLogos = [
  { languageId: 'tarsier', extension: '.trs', key: 'trs' },
  { languageId: 'tarsier-tsx', extension: '.trx', key: 'trx' },
  { languageId: 'tarsier-markdown', extension: '.trm', key: 'trm' },
  { languageId: 'tarsier-config', extension: '.trc', key: 'trc' },
] as const;

describe('VS Code extension per-extension logos', () => {
  it('gives each Tarsier file type its own language icon, theme icon, PNG, SVG, and ICO logo', () => {
    const iconPaths = new Set<string>();
    const svgContents = new Set<string>();

    for (const { languageId, extension, key } of expectedLogos) {
      const language = manifest.contributes?.languages?.find((entry) => entry.id === languageId);
      expect(language?.extensions, languageId).toContain(extension);

      const lightIcon = language?.icon?.light;
      expect(lightIcon, languageId).toBe(`./icons/${key}.png`);
      expect(language?.icon?.dark, languageId).toBe(lightIcon);
      if (typeof lightIcon !== 'string') throw new Error(`Missing language icon for ${languageId}`);
      expect(iconPaths.has(lightIcon), `${languageId} reuses another language icon`).toBe(false);
      iconPaths.add(lightIcon);

      const png = readFileSync(join(extensionRoot, lightIcon));
      expect(png.readUInt32BE(16), `${key}.png width`).toBe(64);
      expect(png.readUInt32BE(20), `${key}.png height`).toBe(64);

      const ico = readFileSync(join(extensionRoot, 'icons', `${key}.ico`));
      expect(ico.readUInt16LE(2), `${key}.ico type`).toBe(1);
      expect(ico[6], `${key}.ico width`).toBe(64);
      expect(ico[7], `${key}.ico height`).toBe(64);

      const definitionId = `_${key}`;
      const themeIconPath = theme.iconDefinitions?.[definitionId]?.iconPath;
      expect(themeIconPath, definitionId).toBe(`./icons/${key}.svg`);
      expect(theme.fileExtensions?.[key], `fileExtensions.${key}`).toBe(definitionId);
      expect(theme.languageIds?.[languageId], `languageIds.${languageId}`).toBe(definitionId);
      if (typeof themeIconPath !== 'string') throw new Error(`Missing theme icon for ${key}`);

      const svg = readFileSync(join(extensionRoot, themeIconPath), 'utf8');
      expect(svg, `${key}.svg title`).toContain(`tarsier-${key}-title`);
      expect(svgContents.has(svg), `${key}.svg duplicates another extension logo`).toBe(false);
      svgContents.add(svg);
    }
  });
});
