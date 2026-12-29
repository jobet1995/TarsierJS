# @tarsierjs/core

> Public APIs, component types, automatic JSX runtime, context, lifecycle, and the app boundary for
> Tarsier.js.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

- App boundary: `createApp`, `App`, `AppOptions`, `RenderHandle`, `RendererAdapter`.
- Components/types: `AnyComponent`, `Component`, `ComponentChild`, `ComponentChildren`,
  `ComponentProps`, `ComponentReturn`, `CSSProperties`, `EmptyProps`, `Props`, `StyleValue`,
  `TarsierElement`.
- Context: `createContext`, `useContext`, `Context`, `ContextProviderProps`. Context uses
  `Context.Provider` as a component and `useContext(context)` to read the current value.
- Lifecycle: `onMount`, `onCleanup`.
- Ownership re-exports from `@tarsierjs/reactivity`: `createRoot`, `getOwner`, `runWithOwner`,
  `Owner`.

Subpaths:

- `@tarsierjs/core/jsx-runtime` — automatic runtime (`jsx`, `jsxs`, `Fragment`, `JSX` namespace).
- `@tarsierjs/core/jsx-dev-runtime` — development runtime (`jsxDEV`, `Fragment`, `JSX`).
- `@tarsierjs/core/internal` — renderer/compiler internals (descriptor helpers and component scope),
  not part of the stable public API.

## Usage

```tsx
import { createApp, createContext, onMount, useContext } from '@tarsierjs/core';
import { createSignal } from '@tarsierjs/reactivity';
import { createRenderer } from '@tarsierjs/runtime-dom';

const ThemeContext = createContext('light');

function App() {
  const [theme, setTheme] = createSignal('light');
  onMount(() => console.log('mounted'));
  return (
    <ThemeContext.Provider value={theme}>
      <button onClick={() => setTheme(theme() === 'light' ? 'dark' : 'light')}>
        {useContext(ThemeContext)}
      </button>
    </ThemeContext.Provider>
  );
}

createApp(App, { renderer: createRenderer(), container: document.getElementById('root')! }).mount();
```

Core stays platform-neutral: `createApp` accepts any `RendererAdapter` through `AppOptions`, and
never imports `@tarsierjs/runtime-dom`. The JSX runtime returns descriptors consumed by renderers and
`@tarsierjs/server-renderer`.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsierjs/reactivity`
