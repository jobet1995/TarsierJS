// Headless `Tabs` primitive.
import type { ComponentReturn } from '@jobet1995/core';
import { jsx, jsxs } from '@jobet1995/core/jsx-runtime';
import type { ComponentScopeState } from '@jobet1995/core/internal';
import type { TabsProps } from './ui-types.js';
import {
  eventKey,
  findClosest,
  getScope,
  isDisabled,
  isHidden,
  queryElements,
  type UiElement,
  type UiKeyboardEvent,
} from './dom.js';

interface TabsState {
  panel: UiElement | null;
  onValueChange: ((value: string) => void) | undefined;
  value: string;
  focusIndex: number;
  selectedIndex: number;
  baseId: string;
  readonly ref: (value: unknown) => void;
}

let tabsCounter = 0;

function createState(): TabsState {
  tabsCounter += 1;
  const state: TabsState = {
    panel: null,
    onValueChange: undefined,
    value: '',
    focusIndex: 0,
    selectedIndex: -1,
    baseId: `tarsier-tabs-${tabsCounter}`,
    ref: (value: unknown): void => {
      if (value === null || value === undefined) {
        state.panel = null;
      } else {
        state.panel = value as UiElement;
      }
    },
  };
  return state;
}

const states = new WeakMap<ComponentScopeState, TabsState>();

function resolveState(): TabsState {
  const scope = getScope();
  if (scope === null) return createState();
  let state = states.get(scope);
  if (state === undefined) {
    state = createState();
    states.set(scope, state);
  }
  return state;
}

function findTabs(panel: UiElement): UiElement[] {
  const explicit = queryElements(panel, '[role="tab"]');
  if (explicit.length > 0) {
    for (const tab of explicit) {
      const role = tab.getAttribute('role');
      if (role !== 'tab') tab.setAttribute('role', 'tab');
    }
    return explicit;
  }
  const fallback = queryElements(panel, 'button, a[href]').filter((element) => {
    const panelAncestor = element.closest('[role="tabpanel"]');
    return panelAncestor === null || !panel.contains(panelAncestor);
  });
  for (const tab of fallback) {
    const role = tab.getAttribute('role');
    if (role === null || role === 'button' || role === 'link') {
      tab.setAttribute('role', 'tab');
    }
  }
  return fallback;
}

function findPanels(panel: UiElement): UiElement[] {
  return queryElements(panel, '[role="tabpanel"]');
}

function readTabValue(tab: UiElement, index: number): string {
  const data =
    tab.getAttribute('data-value') ??
    tab.getAttribute('data-tab-value') ??
    tab.getAttribute('data-tab');
  if (data !== null && data.length > 0) return data;
  const value = tab.value;
  if (typeof value === 'string' && value.length > 0) return value;
  const id = tab.getAttribute('id') ?? tab.id ?? '';
  if (id.startsWith('tab-') && id.length > 4) return id.slice(4);
  const text = (tab.textContent ?? '').trim();
  if (text.length > 0) return text;
  return String(index);
}

function ensureId(element: UiElement, fallback: string): string {
  const existing = element.getAttribute('id');
  if (existing !== null && existing.length > 0) return existing;
  element.setAttribute('id', fallback);
  return fallback;
}

function syncTabs(panel: UiElement, state: TabsState): UiElement[] {
  const tabs = findTabs(panel);
  const panels = findPanels(panel);
  const values = tabs.map((tab, index) => readTabValue(tab, index));

  let selectedIndex = -1;
  for (let index = 0; index < values.length; index += 1) {
    if (values[index] === state.value) {
      selectedIndex = index;
      break;
    }
  }
  if (selectedIndex === -1) {
    for (let index = 0; index < values.length; index += 1) {
      const candidate = values[index];
      if (candidate !== undefined && candidate.toLowerCase() === state.value.toLowerCase()) {
        selectedIndex = index;
        break;
      }
    }
  }
  state.selectedIndex = selectedIndex;
  if (selectedIndex >= 0 && (state.focusIndex < 0 || state.focusIndex >= tabs.length)) {
    state.focusIndex = selectedIndex;
  }
  if (state.focusIndex < 0 || state.focusIndex >= tabs.length) {
    state.focusIndex = 0;
  }

  for (let index = 0; index < tabs.length; index += 1) {
    const tab = tabs[index];
    if (tab === undefined) continue;
    const tabId = ensureId(tab, `${state.baseId}-tab-${index}`);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', index === selectedIndex ? 'true' : 'false');
    const activeIndex = selectedIndex >= 0 ? selectedIndex : state.focusIndex;
    const tabIndex = index === activeIndex ? 0 : -1;
    try {
      tab.tabIndex = tabIndex;
    } catch {
      tab.setAttribute('tabindex', String(tabIndex));
    }

    let panelElement: UiElement | undefined;
    const controls = tab.getAttribute('aria-controls');
    if (controls !== null && controls.length > 0) {
      for (const candidate of panels) {
        if (candidate.getAttribute('id') === controls) {
          panelElement = candidate;
          break;
        }
      }
    } else if (panels[index] !== undefined) {
      panelElement = panels[index];
    }
    if (panelElement !== undefined) {
      panelElement.setAttribute('role', 'tabpanel');
      const panelId = ensureId(panelElement, `${state.baseId}-panel-${index}`);
      tab.setAttribute('aria-controls', panelId);
      if (panelElement.getAttribute('aria-labelledby') === null) {
        panelElement.setAttribute('aria-labelledby', tabId);
      }
    }
  }

  return tabs;
}

function requestSelection(state: TabsState, nextValue: string): void {
  const changed = nextValue !== state.value;
  state.value = nextValue;
  const onValueChange = state.onValueChange;
  if (changed && onValueChange !== undefined) {
    onValueChange(nextValue);
  }
}

function selectTab(state: TabsState, tabs: UiElement[], index: number): void {
  if (tabs.length === 0) return;
  const normalized = ((index % tabs.length) + tabs.length) % tabs.length;
  const tab = tabs[normalized];
  if (tab === undefined || isDisabled(tab)) return;
  state.focusIndex = normalized;
  state.selectedIndex = normalized;
  const nextValue = readTabValue(tab, normalized);
  for (let cursor = 0; cursor < tabs.length; cursor += 1) {
    const candidate = tabs[cursor];
    if (candidate === undefined) continue;
    candidate.setAttribute('aria-selected', cursor === normalized ? 'true' : 'false');
    const tabIndex = cursor === normalized ? 0 : -1;
    try {
      candidate.tabIndex = tabIndex;
    } catch {
      candidate.setAttribute('tabindex', String(tabIndex));
    }
  }
  tab.focus();
  requestSelection(state, nextValue);
}

function handleTabsKeyDown(panel: UiElement, state: TabsState, event: UiKeyboardEvent): void {
  const key = eventKey(event);
  const tabs = findTabs(panel);
  if (tabs.length === 0) return;
  const targetTab = findClosest(event.target, '[role="tab"]', panel);
  if (targetTab === null) return;
  let currentIndex = tabs.indexOf(targetTab);
  if (currentIndex === -1) currentIndex = 0;

  if (key === 'ArrowRight' || key === 'ArrowDown') {
    event.preventDefault();
    const next = nextEnabledIndex(tabs, currentIndex, 1);
    if (next !== -1) selectTab(state, tabs, next);
    return;
  }
  if (key === 'ArrowLeft' || key === 'ArrowUp') {
    event.preventDefault();
    const previous = nextEnabledIndex(tabs, currentIndex, -1);
    if (previous !== -1) selectTab(state, tabs, previous);
    return;
  }
  if (key === 'Home') {
    event.preventDefault();
    const first = nextEnabledIndex(tabs, -1, 1);
    if (first !== -1) selectTab(state, tabs, first);
    return;
  }
  if (key === 'End') {
    event.preventDefault();
    const last = nextEnabledIndex(tabs, 0, -1);
    if (last !== -1) selectTab(state, tabs, last);
    return;
  }
  if (key === 'Enter' || key === ' ') {
    if (!isDisabled(targetTab)) {
      event.preventDefault();
      selectTab(state, tabs, currentIndex);
    }
  }
}

function nextEnabledIndex(tabs: UiElement[], from: number, direction: 1 | -1): number {
  if (tabs.length === 0) return -1;
  for (let offset = 1; offset <= tabs.length; offset += 1) {
    const raw = from + direction * offset;
    const index = ((raw % tabs.length) + tabs.length) % tabs.length;
    const candidate = tabs[index];
    if (candidate !== undefined && !isDisabled(candidate) && !isHidden(candidate)) {
      return index;
    }
  }
  return -1;
}

/**
 * Headless, unstyled tabs primitive.
 *
 * Renders `role="tablist"` and wires `aria-selected`, roving `tabindex`,
 * arrow/Home/End navigation, and `aria-controls`/`aria-labelledby` links
 * between tab elements and `role="tabpanel"` descendants. Selection is
 * controlled through `value` and `onValueChange`.
 */
export function Tabs(props: TabsProps): ComponentReturn {
  const state = resolveState();
  state.onValueChange = props.onValueChange;
  state.value = props.value;

  const sentinelRef = (value: unknown): void => {
    if (value === null || value === undefined) return;
    const panel = state.panel;
    if (panel === null) return;
    panel.setAttribute('role', 'tablist');
    panel.setAttribute('aria-orientation', 'horizontal');
    syncTabs(panel, state);
  };

  const sentinel = jsx('span', {
    hidden: true,
    'aria-hidden': 'true',
    'data-tarsier-tabs-sentinel': '',
    ref: sentinelRef,
  });

  return jsxs('div', {
    role: 'tablist',
    'aria-orientation': 'horizontal',
    'data-tarsier-tabs': '',
    ref: state.ref,
    onKeyDown: (event: UiKeyboardEvent): void => {
      const panel = state.panel;
      if (panel !== null) handleTabsKeyDown(panel, state, event);
    },
    onClick: (event: UiKeyboardEvent): void => {
      const panel = state.panel;
      if (panel === null) return;
      const tabs = findTabs(panel);
      const targetTab = findClosest(event.target, '[role="tab"]', panel);
      if (targetTab === null || isDisabled(targetTab)) return;
      const index = tabs.indexOf(targetTab);
      if (index === -1) return;
      selectTab(state, tabs, index);
    },
    children: [props.children, sentinel],
  });
}
