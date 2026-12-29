// Default VitePress theme entry point for the Tarsier.js documentation.
// TODO(docs): add custom components and styles once the public API stabilises.
import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';

const theme: Theme = {
  extends: DefaultTheme,
};

export default theme;
