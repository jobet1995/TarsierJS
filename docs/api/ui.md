---
title: UI API
---

# `@tarsierjs/ui` API

Headless, unstyled, accessible UI primitives. Components return Tarsier elements, apply ARIA and
keyboard behaviour, and ship no visual styles.

## Exports

| Component | Props type     | Description                                                                                   |
| --------- | -------------- | --------------------------------------------------------------------------------------------- |
| `Dialog`  | `DialogProps`  | Modal dialog with `role="dialog"`, `aria-modal`, focus management, Tab trapping, Escape close |
| `Menu`    | `MenuProps`    | `role="menu"` with roving tabindex, arrow/Home/End/typeahead navigation, dismissal            |
| `Tabs`    | `TabsProps`    | `role="tablist"` with ARIA tab/tabpanel wiring, arrow/Home/End navigation, click activation   |
| `Tooltip` | `TooltipProps` | Shows a `role="tooltip"` element on hover/focus, hides on leave/blur/Escape                   |
| `Switch`  | `SwitchProps`  | `button[role="switch"]` with `aria-checked`, click and Space/Enter toggling                   |

## Props

| Interface      | Fields                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| `DialogProps`  | `open`, `onOpenChange?(open)`, `labelledBy?`, `describedBy?`, `children?` |
| `MenuProps`    | `open`, `onOpenChange?(open)`, `children?`                                |
| `TabsProps`    | `value`, `onValueChange?(value)`, `children?`                             |
| `TooltipProps` | `content`, `children?`                                                    |
| `SwitchProps`  | `checked`, `onCheckedChange?(checked)`, `disabled?`, `labelledBy?`        |

## Usage

```tsx
import { Dialog, Switch, Tabs } from '@tarsierjs/ui';
import { createSignal } from '@tarsierjs/reactivity';

function Settings() {
  const [open, setOpen] = createSignal(false);
  const [enabled, setEnabled] = createSignal(false);
  const [tab, setTab] = createSignal('general');

  return (
    <main>
      <button type="button" onClick={() => setOpen(true)}>
        Open settings
      </button>
      <Switch checked={enabled()} onCheckedChange={setEnabled} labelledBy="notifications-label" />
      <Tabs value={tab()} onValueChange={setTab}>
        <button role="tab" id="general-tab" aria-controls="general-panel">
          General
        </button>
        <section role="tabpanel" id="general-panel" aria-labelledby="general-tab">
          ...
        </section>
      </Tabs>
      <Dialog open={open()} onOpenChange={setOpen} labelledBy="settings-title">
        <h2 id="settings-title">Settings</h2>
      </Dialog>
    </main>
  );
}
```

## Component behavior

- **`Dialog`:** returns `null` when closed. When open it renders a panel with `role="dialog"`,
  `aria-modal="true"`, `tabindex="-1"`, optional `aria-labelledby`/`aria-describedby`, and children.
  Opening records the active element, focuses the first focusable descendant (or the panel), traps
  Tab/Shift+Tab inside the panel, closes on Escape via `onOpenChange(false)`, and restores focus on
  unmount. Document listeners are cleaned up when the component unmounts.
- **`Menu`:** returns `null` when closed. When open it renders `role="menu"` with roving tabindex,
  arrow/Home/End navigation, typeahead, Enter/Space activation, Escape dismissal, outside-click
  dismissal through `onOpenChange(false)`, and focus restoration on close/unmount. Menu items should
  use `role="menuitem"`.
- **`Tabs`:** controlled through `value`/`onValueChange`. Renders `role="tablist"`, wires
  `aria-selected`, roving tabindex, `aria-controls`/`aria-labelledby` between tab elements and
  `role="tabpanel"` descendants, arrow/Home/End navigation, Enter/Space activation, and click
  selection. Does not own tab state; update `value` in `onValueChange`.
- **`Tooltip`:** renders the trigger child with hover/focus handlers and `aria-describedby`, and
  shows a `role="tooltip"` element with the supplied `content`; hides on leave/blur/Escape and
  cleans up document listeners.
- **`Switch`:** renders `button[type="button"][role="switch"]` with `aria-checked`,
  `aria-labelledby`, `disabled`, and `data-state="checked" | "unchecked"`. Click and Space/Enter
  toggle via `onCheckedChange(!checked)` unless disabled.
- All primitives are headless and unstyled: style them with your own CSS or `.trs` `@style`
  sections.

## See also

- [Ecosystem modules](/advanced/ecosystem)
- [Components](/fundamentals/components)
