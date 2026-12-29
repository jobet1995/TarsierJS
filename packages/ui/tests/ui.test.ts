// @vitest-environment happy-dom
import type { TarsierElement } from '@jobet1995/core';
import { jsx, jsxs } from '@jobet1995/core/jsx-runtime';
import { createSignal } from '@jobet1995/reactivity';
import { mount, type RenderHandle } from '@jobet1995/runtime-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Dialog, Menu, Switch, Tabs, Tooltip } from '../src/index.js';

const containers: HTMLElement[] = [];
const handles: RenderHandle[] = [];

function mountUi(component: () => TarsierElement): {
  readonly container: HTMLElement;
  readonly handle: RenderHandle;
} {
  const container = document.createElement('div');
  document.body.appendChild(container);
  containers.push(container);
  const handle = mount(component, container);
  handles.push(handle);
  return { container, handle };
}

function dispatchKey(target: EventTarget, key: string, init?: KeyboardEventInit): void {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }),
  );
}

afterEach(() => {
  for (const handle of handles.splice(0)) {
    try {
      handle.unmount();
    } catch {
      // Ignore double unmounts from individual tests.
    }
  }
  for (const container of containers.splice(0)) container.remove();
  document.body.innerHTML = '';
});

describe('ui primitives', () => {
  it('Dialog traps focus, closes on Escape, and wires aria attributes', () => {
    const opener = document.createElement('button');
    opener.id = 'opener';
    opener.textContent = 'Open';
    document.body.appendChild(opener);
    opener.focus();
    expect(document.activeElement).toBe(opener);

    const [open, setOpen] = createSignal(false);
    function App() {
      return jsx(Dialog, {
        open: open(),
        labelledBy: 'dialog-title',
        describedBy: 'dialog-description',
        onOpenChange: (next: boolean) => setOpen(next),
        children: jsxs('div', {
          children: [
            jsx('h2', { id: 'dialog-title', children: 'Confirm' }),
            jsx('p', { id: 'dialog-description', children: 'Are you sure?' }),
            jsx('button', { id: 'first-action', children: 'Cancel' }),
            jsx('button', { id: 'last-action', children: 'Confirm' }),
          ],
        }),
      });
    }
    const { container } = mountUi(App);
    expect(container.querySelector('[role="dialog"]')).toBeNull();

    setOpen(true);
    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(dialog?.getAttribute('aria-labelledby')).toBe('dialog-title');
    expect(dialog?.getAttribute('aria-describedby')).toBe('dialog-description');
    expect(dialog?.getAttribute('tabindex')).toBe('-1');

    const first = container.querySelector('#first-action');
    const last = container.querySelector('#last-action');
    expect(document.activeElement).toBe(first);

    dispatchKey(first as Element, 'Tab');
    expect(document.activeElement).toBe(last);
    dispatchKey(last as Element, 'Tab');
    expect(document.activeElement).toBe(first);
    dispatchKey(first as Element, 'Tab', { shiftKey: true });
    expect(document.activeElement).toBe(last);

    dispatchKey(last as Element, 'Escape');
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(open()).toBe(false);
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it('Dialog focuses the panel when there are no focusable children', () => {
    const [open, setOpen] = createSignal(false);
    function App() {
      return jsx(Dialog, {
        open: open(),
        onOpenChange: (next: boolean) => setOpen(next),
        children: jsx('p', { children: 'Read only dialog content' }),
      });
    }
    const { container } = mountUi(App);
    setOpen(true);
    const dialog = container.querySelector('[role="dialog"]');
    expect(document.activeElement).toBe(dialog);
    dispatchKey(dialog as Element, 'Escape');
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it('Menu supports arrow-key roving focus and outside-click dismissal', () => {
    const [open, setOpen] = createSignal(true);
    function App() {
      return jsx(Menu, {
        open: open(),
        onOpenChange: (next: boolean) => setOpen(next),
        children: jsx('div', {
          children: [
            jsx('button', { id: 'menu-one', children: 'One' }),
            jsx('button', { id: 'menu-two', children: 'Two' }),
            jsx('button', { id: 'menu-three', children: 'Three' }),
          ],
        }),
      });
    }
    const { container } = mountUi(App);
    const menu = container.querySelector('[role="menu"]');
    expect(menu).not.toBeNull();
    expect(menu?.getAttribute('aria-expanded')).toBe('true');

    const items = Array.from(container.querySelectorAll('[role="menuitem"]'));
    expect(items).toHaveLength(3);
    expect(items.every((item) => item.getAttribute('tabindex') !== null)).toBe(true);
    expect(document.activeElement).toBe(items[0]);
    expect(items[0]?.getAttribute('tabindex')).toBe('0');
    expect(items[1]?.getAttribute('tabindex')).toBe('-1');

    dispatchKey(items[0] as Element, 'ArrowDown');
    expect(document.activeElement).toBe(items[1]);
    expect(items[1]?.getAttribute('tabindex')).toBe('0');
    expect(items[0]?.getAttribute('tabindex')).toBe('-1');

    dispatchKey(items[1] as Element, 'ArrowDown');
    expect(document.activeElement).toBe(items[2]);
    dispatchKey(items[2] as Element, 'ArrowDown');
    expect(document.activeElement).toBe(items[0]);
    dispatchKey(items[0] as Element, 'ArrowUp');
    expect(document.activeElement).toBe(items[2]);
    dispatchKey(items[2] as Element, 'End');
    expect(document.activeElement).toBe(items[2]);
    dispatchKey(items[2] as Element, 'Home');
    expect(document.activeElement).toBe(items[0]);

    dispatchKey(items[0] as Element, 'Escape');
    expect(container.querySelector('[role="menu"]')).toBeNull();
    expect(open()).toBe(false);

    setOpen(true);
    expect(container.querySelector('[role="menu"]')).not.toBeNull();
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(container.querySelector('[role="menu"]')).toBeNull();
    expect(open()).toBe(false);
  });

  it('Tabs supports arrow navigation and aria-controls relationships', () => {
    const [value, setValue] = createSignal('overview');
    const changes: string[] = [];
    function App() {
      return jsx(Tabs, {
        value: value(),
        onValueChange: (next: string) => {
          changes.push(next);
          setValue(next);
        },
        children: jsxs('div', {
          children: [
            jsx('button', {
              id: 'tab-overview',
              role: 'tab',
              'data-value': 'overview',
              children: 'Overview',
            }),
            jsx('button', {
              role: 'tab',
              'data-value': 'details',
              children: 'Details',
            }),
            jsx('div', {
              id: 'panel-overview',
              role: 'tabpanel',
              children: 'Overview panel',
            }),
            jsx('div', {
              role: 'tabpanel',
              children: 'Details panel',
            }),
          ],
        }),
      });
    }
    const { container } = mountUi(App);
    const tablist = container.querySelector('[role="tablist"]');
    expect(tablist).not.toBeNull();
    expect(tablist?.getAttribute('aria-orientation')).toBe('horizontal');

    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
    expect(tabs).toHaveLength(2);
    expect(tabs[0]?.getAttribute('aria-selected')).toBe('true');
    expect(tabs[1]?.getAttribute('aria-selected')).toBe('false');
    expect(tabs[0]?.getAttribute('tabindex')).toBe('0');
    expect(tabs[1]?.getAttribute('tabindex')).toBe('-1');

    const overviewPanel = container.querySelector('#panel-overview');
    expect(tabs[0]?.getAttribute('aria-controls')).toBe('panel-overview');
    expect(overviewPanel?.getAttribute('aria-labelledby')).toBe('tab-overview');
    const detailsTabId = tabs[1]?.getAttribute('id') ?? '';
    expect(detailsTabId.length).toBeGreaterThan(0);
    const detailsPanel = container.querySelectorAll('[role="tabpanel"]')[1];
    const detailsPanelId = detailsPanel?.getAttribute('id') ?? '';
    expect(detailsPanelId.length).toBeGreaterThan(0);
    expect(tabs[1]?.getAttribute('aria-controls')).toBe(detailsPanelId);
    expect(detailsPanel?.getAttribute('aria-labelledby')).toBe(detailsTabId);

    dispatchKey(tabs[0] as Element, 'ArrowRight');
    expect(changes).toEqual(['details']);
    expect(tabs[0]?.getAttribute('aria-selected')).toBe('false');
    expect(tabs[1]?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs[1]?.getAttribute('tabindex')).toBe('0');

    dispatchKey(tabs[1] as Element, 'ArrowRight');
    expect(value()).toBe('overview');
    expect(changes).toEqual(['details', 'overview']);
    expect(tabs[0]?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(tabs[0]);

    dispatchKey(tabs[0] as Element, 'End');
    expect(value()).toBe('details');
    dispatchKey(tabs[1] as Element, 'Home');
    expect(value()).toBe('overview');

    (tabs[1] as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(value()).toBe('details');
    expect(tabs[1]?.getAttribute('aria-selected')).toBe('true');
  });

  it('Tooltip shows on hover/focus, hides on Escape, and links aria-describedby', () => {
    function App() {
      return jsx(Tooltip, {
        content: 'Helpful tip',
        children: jsx('button', { id: 'tip-trigger', children: 'Help' }),
      });
    }
    const { container } = mountUi(App);
    const trigger = container.querySelector('#tip-trigger');
    const tooltip = container.querySelector('[role="tooltip"]');
    expect(trigger).not.toBeNull();
    expect(tooltip).not.toBeNull();
    expect(tooltip?.getAttribute('data-state')).toBe('closed');
    expect((tooltip as HTMLElement).hidden).toBe(true);
    expect(trigger?.getAttribute('aria-describedby')).toBe(tooltip?.id);
    expect(tooltip?.id).toMatch(/^tarsier-tooltip-/);

    trigger?.dispatchEvent(new MouseEvent('mouseenter'));
    expect((tooltip as HTMLElement).hidden).toBe(false);
    expect(tooltip?.getAttribute('data-state')).toBe('open');

    dispatchKey(trigger as Element, 'Escape');
    expect((tooltip as HTMLElement).hidden).toBe(true);
    expect(tooltip?.getAttribute('data-state')).toBe('closed');

    (trigger as HTMLElement).focus();
    expect((tooltip as HTMLElement).hidden).toBe(false);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect((tooltip as HTMLElement).hidden).toBe(true);

    trigger?.dispatchEvent(new MouseEvent('mouseenter'));
    expect((tooltip as HTMLElement).hidden).toBe(false);
    trigger?.dispatchEvent(new MouseEvent('mouseleave'));
    expect((tooltip as HTMLElement).hidden).toBe(true);

    (trigger as HTMLElement).blur();
    (trigger as HTMLElement).focus();
    expect((tooltip as HTMLElement).hidden).toBe(false);
    (trigger as HTMLElement).blur();
    expect((tooltip as HTMLElement).hidden).toBe(true);
  });

  it('Switch toggles with Space/Enter and exposes aria-checked', () => {
    const [checked, setChecked] = createSignal(false);
    const changes: boolean[] = [];
    function App() {
      return jsx(Switch, {
        checked: checked(),
        labelledBy: 'switch-label',
        onCheckedChange: (next: boolean) => {
          changes.push(next);
          setChecked(next);
        },
      });
    }
    const { container } = mountUi(App);
    const control = container.querySelector('[role="switch"]');
    expect(control).not.toBeNull();
    expect(control?.tagName).toBe('BUTTON');
    expect(control?.getAttribute('type')).toBe('button');
    expect(control?.getAttribute('aria-checked')).toBe('false');
    expect(control?.getAttribute('aria-labelledby')).toBe('switch-label');
    expect(control?.getAttribute('data-state')).toBe('unchecked');

    dispatchKey(control as Element, ' ');
    expect(changes).toEqual([true]);
    expect(checked()).toBe(true);
    expect(control?.getAttribute('aria-checked')).toBe('true');
    expect(control?.getAttribute('data-state')).toBe('checked');

    dispatchKey(control as Element, 'Enter');
    expect(changes).toEqual([true, false]);
    expect(control?.getAttribute('aria-checked')).toBe('false');

    (control as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(changes).toEqual([true, false, true]);
    expect(control?.getAttribute('aria-checked')).toBe('true');

    const onCheckedChange = vi.fn();
    const second = mountUi(() => jsx(Switch, { checked: false, disabled: true, onCheckedChange }));
    const disabled = second.container.querySelector('[role="switch"]');
    expect(disabled?.hasAttribute('disabled')).toBe(true);
    dispatchKey(disabled as Element, ' ');
    dispatchKey(disabled as Element, 'Enter');
    (disabled as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('primitives are unstyled and update only affected DOM attributes', () => {
    const [checked, setChecked] = createSignal(false);
    function App() {
      return jsx(Switch, {
        checked: checked(),
        onCheckedChange: (next: boolean) => setChecked(next),
      });
    }
    const { container } = mountUi(App);
    const control = container.querySelector('[role="switch"]');
    expect(control).not.toBeNull();
    expect(control?.getAttribute('class')).toBeNull();
    expect(control?.getAttribute('style')).toBeNull();

    setChecked(true);
    const updated = container.querySelector('[role="switch"]');
    expect(updated).toBe(control);
    expect(updated?.getAttribute('aria-checked')).toBe('true');
    expect(updated?.getAttribute('data-state')).toBe('checked');
    expect(updated?.getAttribute('class')).toBeNull();
    expect(updated?.getAttribute('style')).toBeNull();

    const [value, setValue] = createSignal('one');
    const second = mountUi(() =>
      jsx(Tabs, {
        value: value(),
        onValueChange: (next: string) => setValue(next),
        children: [
          jsx('button', { role: 'tab', 'data-value': 'one', children: 'One' }),
          jsx('button', { role: 'tab', 'data-value': 'two', children: 'Two' }),
        ],
      }),
    );
    const tablist = second.container.querySelector('[role="tablist"]');
    const firstTab = second.container.querySelector('[role="tab"]');
    expect(tablist?.getAttribute('class')).toBeNull();
    expect(tablist?.getAttribute('style')).toBeNull();
    setValue('two');
    expect(second.container.querySelector('[role="tablist"]')).toBe(tablist);
    expect(second.container.querySelector('[role="tab"]')).toBe(firstTab);
    expect(firstTab?.getAttribute('aria-selected')).toBe('false');
  });
});
