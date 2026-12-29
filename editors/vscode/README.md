# Tarsier.js for VS Code

Declarative VS Code extension for Tarsier.js projects. **No runtime code, no dependencies** —
everything is contributed through `package.json` and static assets.

## Framework file types

| Extension | Language id        | Grammar          | Logo                                                                 | Purpose                                                                               |
| --------- | ------------------ | ---------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `.trs`    | `tarsier`          | `source.tarsier` | <img src="./icons/trs.svg" width="36" height="36" alt=".trs logo" /> | Code-first single-file components (TypeScript + JSX, optional `@style` section)       |
| `.trx`    | `tarsier-tsx`      | `source.trx`     | <img src="./icons/trx.svg" width="36" height="36" alt=".trx logo" /> | App-level TypeScript + JSX modules (`app.trx`, `main.trx`, plain JSX modules)         |
| `.trm`    | `tarsier-markdown` | `source.trm`     | <img src="./icons/trm.svg" width="36" height="36" alt=".trm logo" /> | Tarsier Markdown content files (YAML frontmatter + Markdown, used by CMS collections) |
| `.trc`    | `tarsier-config`   | `source.trc`     | <img src="./icons/trc.svg" width="36" height="36" alt=".trc logo" /> | Tarsier project config (`tarsier.config.trc`, TypeScript module)                      |

Each extension has its own logo in the same Tarsier family — the tarsier mascot on a midnight navy
badge with a distinct accent colour, glyph, and ribbon:

- **`.trs` — amber `<>`:** Tarsier component (`icons/trs.svg`, `trs.png`, `trs.ico`).
- **`.trx` — sky blue `{}`:** Tarsier module (`icons/trx.svg`, `trx.png`, `trx.ico`).
- **`.trm` — mint `#`:** Tarsier Markdown content (`icons/trm.svg`, `trm.png`, `trm.ico`).
- **`.trc` — violet sliders:** Tarsier config (`icons/trc.svg`, `trc.png`, `trc.ico`).

All four logos are used both as language icons (`contributes.languages[].icon`, 64×64 PNG light +
dark) and in the bundled **Tarsier Icons** file icon theme (`icons/{trs,trx,trm,trc}.svg`)
so each extension keeps its own logo even in themes that fall back to language icons.
`icons/tarsier.svg`, `tarsier.png`, and `tarsier.ico` remain the primary Tarsier.js brand assets.

## Grammars: Tarsier syntax + TypeScript syntax

| Grammar                    | Files                                                   | What it does                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `source.tarsier`           | `.trs`                                                  | Own grammar for the `.trs` layout: the `@style` / `@style global` directive (`meta.style-section.tarsier`, `keyword.control.directive.tarsier`, `storage.modifier.tarsier`). Embeds `source.tsx` for the code section and `source.css` after `@style`.                                                                                                        |
| `source.trx`               | `.trx`                                                  | Own grammar for Tarsier modules; embeds `source.tsx`.                                                                                                                                                                                                                                                                                                         |
| `source.trm`               | `.trm`                                                  | Own grammar for Tarsier Markdown: YAML frontmatter (`meta.frontmatter.trm`, `source.yaml`) + VS Code's Markdown grammar (`text.html.markdown`).                                                                                                                                                                                                               |
| `source.trc`               | `.trc`                                                  | Own grammar for Tarsier config; embeds `source.ts`.                                                                                                                                                                                                                                                                                                           |
| `tarsier.injection`        | import strings in `.ts`, `.tsx`, `.trs`, `.trx`, `.trc` | Import injection (`injectionSelector: "L:meta.import string.quoted"`): scopes module specifiers in `import ... from '...'`, side-effect `import '...'`, and `import type ...` with `meta.import.tarsier`, `string.quoted.tarsier`, `support.module.tarsier` / `support.module.tarsier-file`.                                                                  |
| `tarsier.export-injection` | `export ... from` in the same files                     | Re-export injection (`injectionSelector: "L:meta.export -comment -string"`): scopes module specifiers after `from` in `export ... from '...'` (`meta.export.tarsier`, `keyword.control.from.tarsier`, `string.quoted.tarsier`, `support.module.tarsier` / `support.module.tarsier-file`) without touching exported string values, comments, or plain strings. |

Both injection grammars are contributed with `injectTo` targeting `source.ts`, `source.tsx`,
`source.tarsier`, `source.trx`, and `source.trc`. Plain TypeScript/TSX files keep their built-in
grammar and only gain Tarsier scopes on import/re-export specifiers; `.trs`, `.trx`, and `.trc` reuse
the same injections instead of duplicating import regexes.

Import scopes: `support.module.tarsier` for `@tarsier/*` packages and `support.module.tarsier-file`
for `*.trs` / `*.trx` module specifiers. Regular `.ts` / `.tsx` syntax is never replaced.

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

That theme maps `.trs`, `.trx`, `.trm`, and `.trc` (and their language ids) to their own
per-extension logos. Generic files and folders use neutral icons; switch back to your normal theme
whenever you like.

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
  `source.yaml`. The injection grammars rely on the built-in `meta.import` / `meta.export` scopes
  produced by the TypeScript and TSX grammars. Automated grammar tests in the repository are
  planned.
- **Windows Explorer** (outside VS Code) file association and icon require an OS-level installer /
  registry entry; this extension cannot change Explorer icons. Per-extension `.ico` assets
  (`icons/trs.ico`, `trx.ico`, `trm.ico`, `trc.ico`) and the primary `icons/tarsier.ico` are
  included for that future installer.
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
│   ├── tarsier.injection.tmLanguage.json        # tarsier.injection — import specifiers
│   └── tarsier-export-injection.tmLanguage.json # tarsier.export-injection — re-export specifiers
├── icon-theme.json                         # "Tarsier Icons" file icon theme
├── icons/
│   ├── trs.svg / trs.png / trs.ico         # .trs component logo (amber <>)
│   ├── trx.svg / trx.png / trx.ico         # .trx module logo (sky blue {})
│   ├── trm.svg / trm.png / trm.ico         # .trm Markdown logo (mint #)
│   ├── trc.svg / trc.png / trc.ico         # .trc config logo (violet sliders)
│   ├── tarsier.svg / tarsier.png / tarsier.ico  # primary Tarsier.js brand logo
│   ├── file.svg                            # generic file icon for the Tarsier Icons theme
│   ├── folder.svg
│   └── folder-open.svg
└── README.md
```
