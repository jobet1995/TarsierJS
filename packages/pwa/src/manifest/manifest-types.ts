// Public types for the Web App Manifest.

/** Display mode for an installed PWA. */
export type ManifestDisplay = 'fullscreen' | 'standalone' | 'minimal-ui' | 'browser';

/** One icon entry in the web app manifest. */
export interface ManifestIcon {
  readonly src: string;
  /** Declared sizes, for example `"192x192 512x512"` or `"any"`. */
  readonly sizes: string;
  readonly type?: string;
  readonly purpose?: 'any' | 'maskable' | 'monochrome';
}

/** Web App Manifest descriptor. */
export interface WebManifest {
  readonly name: string;
  readonly shortName: string;
  readonly description?: string;
  readonly startUrl: string;
  readonly display: ManifestDisplay;
  readonly backgroundColor?: string;
  readonly themeColor?: string;
  readonly icons: readonly ManifestIcon[];
}
