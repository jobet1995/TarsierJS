import { createContext } from '@tarsier/core';

export type ThemeName = 'light' | 'dark';

/** Reactive theme accessor shared through context. */
export const ThemeContext = createContext<() => ThemeName>(() => 'light');
