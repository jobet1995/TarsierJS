# @tarsier/core

> Public APIs, component types, automatic JSX runtime, context, lifecycle, and the app boundary for
> Tarsier.js.

**Status:** implemented (`0.0.0`, not yet published to npm).

## Exports

- App boundary: `createApp`, `App`, `AppOptions`, `RenderHandle`, `RendererAdapter`.
- Components/types: `AnyComponent`, `Component`, `ComponentChild`, `ComponentChildren`,
  `ComponentProps`, `ComponentReturn`, `CSSProperties`, `EmptyProps`, `Props`, `StyleValue`,
  `TarsierElement`.
- Context: `createContext`, `useContext`, `Context`, `ContextProviderProps`. Context uses
  `Context.Provider` as a component and `useContext(context)` to read the current value.
- Lifecycle: `onMount`, `onCleanup`.
- Ownership re-exports from `@tarsier/reactivity`: `createRoot`, `getOwner`, `runWithOwner`,
  `Owner`.

Subpaths:

- `@tarsier/core/jsx-runtime` — automatic runtime (`jsx`, `jsxs`, `Fragment`, `JSX` namespace).
- `@tarsier/core/jsx-dev-runtime` — development runtime (`jsxDEV`, `Fragment`, `JSX`).
- `@tarsier/core/internal` — renderer/compiler internals (descriptor helpers and component scope),
  not part of the stable public API.

## Usage

```tsx
import { createApp, createContext, onMount, useContext } from '@tarsier/core';
import { createSignal } from '@tarsier/reactivity';
import { createRenderer } from '@tarsier/runtime-dom';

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
never imports `@tarsier/runtime-dom`. The JSX runtime returns descriptors consumed by renderers and
`@tarsier/server-renderer`.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/reactivity`
