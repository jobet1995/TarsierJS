// Service worker registration placeholder (browser).
// TODO(Phase 6): register the generated service worker, handle update
// notifications, and return a disposer. Guard when `navigator.serviceWorker` is
// unavailable (SSR or unsupported browsers).

/** Options for `registerServiceWorker`. */
export interface RegisterServiceWorkerOptions {
  /** Service worker script URL. Defaults to `"/sw.js"`. */
  readonly scriptUrl?: string;
  /** Registration scope. Defaults to `"/"`. */
  readonly scope?: string;
}

/**
 * Registers the Tarsier.js service worker in the browser.
 *
 * @throws Error until the Phase 6 PWA layer is implemented.
 */
export function registerServiceWorker(options?: RegisterServiceWorkerOptions): Promise<() => void> {
  void options;
  throw new Error('@tarsier/pwa: registerServiceWorker() is not implemented yet.');
}
