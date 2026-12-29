// VitePress configuration for the Tarsier.js documentation site.
import { defineConfig } from 'vitepress';

const guideSidebar = [
  {
    text: 'Guide',
    items: [
      { text: 'Introduction', link: '/guide/' },
      { text: 'Installation', link: '/guide/installation' },
      { text: 'Quick start', link: '/guide/quick-start' },
      { text: 'CLI & commands', link: '/guide/cli' },
      { text: 'Project structure', link: '/guide/project-structure' },
      { text: 'File types', link: '/guide/file-types' },
      { text: 'Design principles', link: '/guide/design' },
      { text: 'Capability map', link: '/guide/capabilities' },
      { text: 'Testing', link: '/guide/testing' },
    ],
  },
];

const fundamentalsSidebar = [
  {
    text: 'Fundamentals',
    items: [
      { text: 'Components', link: '/fundamentals/components' },
      { text: 'JSX', link: '/fundamentals/jsx' },
      { text: 'Single-file components', link: '/fundamentals/single-file-components' },
      { text: 'Props', link: '/fundamentals/props' },
      { text: 'Lifecycle', link: '/fundamentals/lifecycle' },
    ],
  },
];

const reactivitySidebar = [
  {
    text: 'Reactivity',
    items: [
      { text: 'Signals', link: '/reactivity/signals' },
      { text: 'Effects', link: '/reactivity/effects' },
      { text: 'Memos', link: '/reactivity/memos' },
      { text: 'Batching', link: '/reactivity/batching' },
    ],
  },
];

const advancedSidebar = [
  {
    text: 'Advanced',
    items: [
      { text: 'Context', link: '/advanced/context' },
      { text: 'Forms & validation', link: '/advanced/forms' },
      { text: 'Internationalization', link: '/advanced/i18n' },
      { text: 'Content & CMS', link: '/advanced/content' },
      { text: 'REST & GraphQL data', link: '/advanced/data' },
      { text: 'Server & API routes', link: '/advanced/server' },
      { text: 'Head & SEO', link: '/advanced/head' },
      { text: 'Ecosystem modules', link: '/advanced/ecosystem' },
      { text: 'Custom renderers', link: '/advanced/custom-renderers' },
      { text: 'Performance', link: '/advanced/performance' },
    ],
  },
];

const apiSidebar = [
  {
    text: 'Foundation',
    items: [
      { text: 'Reactivity', link: '/api/reactivity' },
      { text: 'Core', link: '/api/core' },
      { text: 'Runtime DOM', link: '/api/runtime-dom' },
      { text: 'Compiler', link: '/api/compiler' },
    ],
  },
  {
    text: 'Developer experience',
    items: [
      { text: 'Router', link: '/api/router' },
      { text: 'Testing', link: '/api/testing' },
      { text: 'CLI', link: '/api/cli' },
      { text: 'Devtools', link: '/api/devtools' },
    ],
  },
  {
    text: 'Server, content & data',
    items: [
      { text: 'Server renderer', link: '/api/server-renderer' },
      { text: 'Content', link: '/api/content' },
      { text: 'Data', link: '/api/data' },
      { text: 'Server', link: '/api/server' },
    ],
  },
  {
    text: 'Application features',
    items: [
      { text: 'Forms', link: '/api/forms' },
      { text: 'i18n', link: '/api/i18n' },
      { text: 'Head', link: '/api/head' },
      { text: 'Auth', link: '/api/auth' },
      { text: 'Store', link: '/api/store' },
      { text: 'Realtime', link: '/api/realtime' },
      { text: 'Config', link: '/api/config' },
    ],
  },
  {
    text: 'Ecosystem & platform',
    items: [
      { text: 'UI', link: '/api/ui' },
      { text: 'Motion', link: '/api/motion' },
      { text: 'Image', link: '/api/image' },
      { text: 'PWA', link: '/api/pwa' },
      { text: 'Adapters', link: '/api/adapters' },
      { text: 'Language server', link: '/api/language-server' },
    ],
  },
];

export default defineConfig({
  title: 'Tarsier.js',
  description:
    'See changes. React instantly. A TypeScript-first full-stack framework built around fine-grained reactivity and direct DOM rendering, with its own file types (.trs components, .trx modules, .trm Markdown content, .trc config), REST and GraphQL data and API routes, forms, i18n, head management, auth, realtime, optional ecosystem modules, and server-side rendering.',
  lang: 'en-US',
  cleanUrls: true,
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }]],
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: 'Guide', link: '/guide/' },
      { text: 'Fundamentals', link: '/fundamentals/components' },
      { text: 'Reactivity', link: '/reactivity/signals' },
      { text: 'API', link: '/api/core' },
    ],
    sidebar: {
      '/guide/': guideSidebar,
      '/fundamentals/': fundamentalsSidebar,
      '/reactivity/': reactivitySidebar,
      '/advanced/': advancedSidebar,
      '/api/': apiSidebar,
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/jobet1995/tarsierjs' }],
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026 Jobet P. Casquejo',
    },
    outline: { level: [2, 3] },
    search: { provider: 'local' },
  },
});
