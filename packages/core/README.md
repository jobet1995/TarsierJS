# @jobet1995/core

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
- Ownership re-exports from `@jobet1995/reactivity`: `createRoot`, `getOwner`, `runWithOwner`,
  `Owner`.

Subpaths:

- `@jobet1995/core/jsx-runtime` — automatic runtime (`jsx`, `jsxs`, `Fragment`, `JSX` namespace).
- `@jobet1995/core/jsx-dev-runtime` — development runtime (`jsxDEV`, `Fragment`, `JSX`).
- `@jobet1995/core/internal` — renderer/compiler internals (descriptor helpers and component scope),
  not part of the stable public API.

## Usage

```tsx
import { createApp, createContext, onMount, useContext } from '@jobet1995/core';
import { createSignal } from '@jobet1995/reactivity';
import { createRenderer } from '@jobet1995/runtime-dom';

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
never imports `@jobet1995/runtime-dom`. The JSX runtime returns descriptors consumed by renderers and
`@jobet1995/server-renderer`.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@jobet1995/reactivity`
