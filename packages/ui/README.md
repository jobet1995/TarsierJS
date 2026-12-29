# @jobet1995/ui

> Headless, unstyled, accessible UI primitives built for Tarsier.js direct DOM rendering.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Primitives

| Component | Props type     | Behaviour                                                                                        |
| --------- | -------------- | ------------------------------------------------------------------------------------------------ |
| `Dialog`  | `DialogProps`  | `role="dialog"`, `aria-modal`, focus management, Escape-to-close, Tab trapping, focus restore    |
| `Menu`    | `MenuProps`    | Headless menu with ARIA roles, focus handling, and keyboard navigation                           |
| `Tabs`    | `TabsProps`    | Controlled tabs (`value`/`onValueChange`) with ARIA tab/tabpanel wiring and arrow-key activation |
| `Tooltip` | `TooltipProps` | Hover/focus tooltip wiring with `role="tooltip"` and `aria-describedby`                          |
| `Switch`  | `SwitchProps`  | `button[role="switch"]` with `aria-checked`, click and Space/Enter toggling                      |

Props types are exported from the package root: `DialogProps` (`open`, `onOpenChange`, `labelledBy`,
`describedBy`, `children`), `MenuProps` (`open`, `onOpenChange`, `children`), `TabsProps` (`value`,
`onValueChange`, `children`), `TooltipProps` (`content`, `children`), and `SwitchProps` (`checked`,
`onCheckedChange`, `disabled`, `labelledBy`).

## Usage

```tsx
import { Dialog, Switch, Tabs } from '@jobet1995/ui';
import { createSignal } from '@jobet1995/reactivity';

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

## Design notes

- **Headless and unstyled:** Tarsier.js ships behaviour and accessibility wiring, not a visual design
  system. Style with your own CSS or `@style` sections in `.trs` single-file components.
- **No wrapper components or macros:** primitives accept plain typed props and return
  `ComponentReturn`, so they work in `.tsx` and `.trs` files alike.
- **Accessibility is the contract:** ARIA attributes, keyboard interaction, and focus management are
  implemented and covered by unit and integration tests.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@jobet1995/core`
