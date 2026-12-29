// Service worker registration helper (browser).

/** Options for `registerServiceWorker`. */
export interface RegisterServiceWorkerOptions {
  /** Service worker script URL. Defaults to `"/sw.js"`. */
  readonly scriptUrl?: string;
  /** Registration scope. Defaults to `"/"`. */
  readonly scope?: string;
}

function noop(): void {
  // Intentionally empty: used when service workers are unavailable.
}

/**
 * Registers the Tarsier.js service worker in the browser.
 *
 * When running during SSR or in a browser without Service Worker support this
 * resolves to a no-op disposer instead of throwing. The returned disposer
 * removes update listeners and unregisters the registration.
 */
export function registerServiceWorker(options?: RegisterServiceWorkerOptions): Promise<() => void> {
  const scriptUrl = options?.scriptUrl ?? '/sw.js';
  const scope = options?.scope ?? '/';

  if (
    typeof navigator === 'undefined' ||
    navigator === null ||
    typeof navigator.serviceWorker === 'undefined' ||
    navigator.serviceWorker === null ||
    typeof navigator.serviceWorker.register !== 'function'
  ) {
    return Promise.resolve(noop);
  }

  const container = navigator.serviceWorker;
  let registration: ServiceWorkerRegistration | null = null;
  let disposed = false;
  const cleanups: (() => void)[] = [];

  const formatError = (error: unknown): Error => {
    const message = error instanceof Error ? error.message : String(error);
    return new Error(
      `@tarsierjs/pwa: failed to register service worker "${scriptUrl}": ${message}`,
    );
  };

  let registrationPromise: Promise<ServiceWorkerRegistration>;
  try {
    registrationPromise = Promise.resolve(container.register(scriptUrl, { scope }));
  } catch (error: unknown) {
    return Promise.reject(formatError(error));
  }

  return registrationPromise.then(
    (registered) => {
      registration = registered;

      const onUpdateFound = (): void => {
        const installing = registration?.installing;
        if (!installing) return;
        const onStateChange = (): void => {
          if (installing.state === 'installed' && container.controller) {
            if (
              typeof window !== 'undefined' &&
              typeof window.dispatchEvent === 'function' &&
              typeof CustomEvent === 'function'
            ) {
              window.dispatchEvent(
                new CustomEvent('tarsier:sw-update', {
                  detail: { registration, worker: installing },
                }),
              );
            }
          }
          if (typeof installing.removeEventListener === 'function') {
            installing.removeEventListener('statechange', onStateChange);
          }
        };
        if (typeof installing.addEventListener === 'function') {
          installing.addEventListener('statechange', onStateChange);
          cleanups.push(() => {
            if (typeof installing.removeEventListener === 'function') {
              installing.removeEventListener('statechange', onStateChange);
            }
          });
        }
      };

      if (registration !== null && typeof registration.addEventListener === 'function') {
        registration.addEventListener('updatefound', onUpdateFound);
        cleanups.push(() => {
          if (registration !== null && typeof registration.removeEventListener === 'function') {
            registration.removeEventListener('updatefound', onUpdateFound);
          }
        });
      }

      return (): void => {
        if (disposed) return;
        disposed = true;
        for (const cleanup of cleanups.splice(0)) {
          try {
            cleanup();
          } catch {
            // Ignore cleanup failures while disposing.
          }
        }
        if (registration !== null && typeof registration.unregister === 'function') {
          void registration.unregister();
        }
      };
    },
    (error: unknown) => {
      throw formatError(error);
    },
  );
}
