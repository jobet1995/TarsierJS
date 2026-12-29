# Tarsier.js for VS Code

Declarative VS Code extension for Tarsier.js projects. **No runtime code, no dependencies** —
everything is contributed through `package.json` and static assets.

## Framework file types

| Extension | Language id        | Grammar          | Icon    | Purpose                                                                               |
| --------- | ------------------ | ---------------- | ------- | ------------------------------------------------------------------------------------- |
| `.trs`    | `tarsier`          | `source.tarsier` | Tarsier | Code-first single-file components (TypeScript + JSX, optional `@style` section)       |
| `.trx`    | `tarsier-tsx`      | `source.trx`     | Tarsier | App-level TypeScript + JSX modules (`app.trx`, `main.trx`, plain JSX modules)         |
| `.trm`    | `tarsier-markdown` | `source.trm`     | Tarsier | Tarsier Markdown content files (YAML frontmatter + Markdown, used by CMS collections) |
| `.trc`    | `tarsier-config`   | `source.trc`     | Tarsier | Tarsier project config (`tarsier.config.trc`, TypeScript module)                      |

All four extensions show the **Tarsier logo** as their file icon
(`contributes.languages[].icon` → `icons/tarsier.png`, light + dark). The bundled **Tarsier Icons**
file icon theme maps all four extensions and language ids to `icons/tarsier.svg`.

## Grammars: Tarsier syntax + TypeScript syntax

| Grammar             | Files                        | What it does                                                                                                                                                                                              |
| ------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `source.tarsier`    | `.trs`                       | Own grammar for the `.trs` layout: `@style` / `@style global` directives and Tarsier imports (`@tarsier/*`, `*.trs` / `*.trx`). Embeds `source.tsx` for the code section and `source.css` after `@style`. |
| `source.trx`        | `.trx`                       | Own grammar for Tarsier modules: Tarsier import scopes + embedded `source.tsx`.                                                                                                                           |
| `source.trm`        | `.trm`                       | Own grammar for Tarsier Markdown: YAML frontmatter (`source.yaml`) + VS Code's Markdown grammar (`text.html.markdown`).                                                                                   |
| `source.trc`        | `.trc`                       | Own grammar for Tarsier config: Tarsier import scopes + embedded `source.ts`.                                                                                                                             |
| `tarsier.injection` | injected into `.ts` / `.tsx` | Injected into `source.ts` and `source.tsx` via `injectTo` (`injectionSelector: "L:source -comment -string"`), so plain TypeScript/TSX files keep their built-in syntax and gain Tarsier import scopes.    |

Import scopes: `support.module.tarsier` for `@tarsier/*` packages and `support.module.tarsier-file`
for `*.trs` / `*.trx` imports. Regular `.ts` / `.tsx` syntax is never replaced.

## Installing locally

Pick one of these:

1. **Install from folder (quickest):** open VS Code → Extensions view → `...` menu →
   **Install Extension from Location…** → select this `editors/vscode` folder.
2. **Extension Development Host:** open `editors/vscode` in VS Code and press **F5**.
3. **Package a VSIX** (needs network access for `@vscode/vsce` once):
   ```sh
   cd editors/vscode
   npx @vscode/vsce package
   code --install-extension tarsier-vscode-0.0.0.vsix
   ```

Then create or open any `.trs`, `.trx`, `.trm`, or `.trc` file — for example
`examples/counter/src/components/Counter.trs`, `examples/counter/src/app.trx`, or
`examples/cms/content/posts/hello-tarsier.trm`.

## Why the tarsier icon might not show (and how to fix it)

VS Code uses a language's default icon only when the active file icon theme has no icon for the
extension. With some themes you may need to pick the bundled theme:

**Preferences: File Icon Theme → Tarsier Icons**

That theme maps `.trs`, `.trx`, `.trm`, and `.trc` (and their language ids) to the Tarsier logo.
Generic files and folders use neutral icons; switch back to your normal theme whenever you like.

## Scope and limitations

- This extension is **declarative only**: there is no `main` entry, no activation code, and no
  language server client yet. Diagnostics, completions, and go-to-definition for all four language
  ids will be wired to `@tarsier/language-server` once that package is implemented.
- **Language registration only:** the compiler and CLI do not compile `.trs`/`.trx` or load
  `.trm`/`.trc` yet. VS Code shows icons and syntax highlighting; it does not execute or type-check
  these files.
- **TypeScript language features:** `.trs`, `.trx`, and `.trc` use their own Tarsier language ids,
  so VS Code's built-in TypeScript IntelliSense does not attach to them yet, and `.trm` uses its own
  Markdown language id. Highlighting works today through the embedded grammars; IntelliSense,
  diagnostics, and formatting will arrive with the `@tarsier/language-server` client.
- **Grammars:** `source.tarsier` and `source.trx` delegate code to VS Code's built-in TSX grammar,
  `source.trc` to the built-in TypeScript grammar, and `source.tarsier` delegates `@style` content
  to the built-in CSS grammar, so highlighting depends on those built-in grammars (bundled with
  VS Code). `source.trm` delegates body content to `text.html.markdown` and frontmatter to
  `source.yaml`. Regex-level grammar tests are planned.
- **Windows Explorer** (outside VS Code) file association and icon require an OS-level installer /
  registry entry; this extension cannot change Explorer icons. `icons/tarsier.ico` is included as
  the icon asset for that future installer.
- `publisher` (`tarsierjs`) and version (`0.0.0`) are placeholders; the extension is not published to
  the VS Code Marketplace.

## File layout

```text
editors/vscode/
├── package.json                            # languages, grammars, and icon-theme contributions
├── language-configuration.json             # brackets, comments, folding
├── syntaxes/
│   ├── tarsier.tmLanguage.json             # source.tarsier — .trs
│   ├── tarsier-tsx.tmLanguage.json         # source.trx — .trx
│   ├── tarsier-markdown.tmLanguage.json    # source.trm — .trm
│   ├── tarsier-config.tmLanguage.json      # source.trc — .trc
│   └── tarsier.injection.tmLanguage.json   # tarsier.injection — TS/TSX imports
├── icon-theme.json                         # "Tarsier Icons" file icon theme
├── icons/
│   ├── tarsier.png                         # 64×64 language/file icon (light + dark)
│   ├── tarsier.svg                         # vector Tarsier logo (icon theme)
│   ├── tarsier.ico                         # Windows icon for future Explorer association
│   ├── file.svg                            # generic file icon for the Tarsier Icons theme
│   ├── folder.svg
│   └── folder-open.svg
└── README.md
```
