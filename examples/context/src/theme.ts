import { createContext } from '@tarsierjs/core';

export type ThemeName = 'light' | 'dark';

/** Reactive theme accessor shared through context. */
export const ThemeContext = createContext<() => ThemeName>(() => 'light');
