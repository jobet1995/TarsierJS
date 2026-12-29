import { createContext } from '@jobet1995/core';

export type ThemeName = 'light' | 'dark';

/** Reactive theme accessor shared through context. */
export const ThemeContext = createContext<() => ThemeName>(() => 'light');
