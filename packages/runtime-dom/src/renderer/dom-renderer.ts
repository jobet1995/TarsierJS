// Direct DOM renderer with fine-grained component reactivity.
import type { AnyComponent, Component, RenderHandle, TarsierElement } from '@tarsierjs/core';
import {
  Fragment,
  createComponentScope,
  createElementDescriptor,
  getContextProviderInfo,
  isFragmentType,
  isRuntimeElement,
  runWithComponentScope,
  type ComponentScopeState,
  type ContextProviderInfo,
  type RuntimeElement,
} from '@tarsierjs/core/internal';
import {
  createEffect,
  createRoot,
  createSignal,
  getOwner,
  runWithOwner,
  type Accessor,
  type Owner,
  type Setter,
} from '@tarsierjs/reactivity';
import type { ClassValue } from '../attributes/class.js';
import { setClass } from '../attributes/class.js';
import { setAttribute } from '../attributes/set-attribute.js';
import { setStyle, type StyleValue } from '../attributes/style.js';
import { applyRef, type Ref } from '../directives/ref.js';
import { isSvgTag } from '../elements/create-element.js';
import type { DomContainer } from '../elements/element-types.js';
import { addEventListener } from '../events/event-listener.js';
import type { EventListenerValue } from '../events/event-types.js';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

type RenderContext = ReadonlyMap<symbol, unknown>;

const BOOLEAN_PROPERTIES = new Set([
  'checked',
  'selected',
  'disabled',
  'multiple',
  'readOnly',
  'required',
  'open',
  'hidden',
]);

const HTML_ATTR_ALIASES: Readonly<Record<string, string>> = {
  htmlFor: 'for',
  for: 'for',
  autoFocus: 'autofocus',
  autoComplete: 'autocomplete',
  autoPlay: 'autoplay',
  colSpan: 'colspan',
  rowSpan: 'rowspan',
  encType: 'enctype',
  noValidate: 'novalidate',
  readOnly: 'readonly',
  maxLength: 'maxlength',
  minLength: 'minlength',
  srcSet: 'srcset',
  crossOrigin: 'crossorigin',
  referrerPolicy: 'referrerpolicy',
  httpEquiv: 'http-equiv',
  acceptCharset: 'accept-charset',
  contentEditable: 'contenteditable',
  spellcheck: 'spellcheck',
  tabIndex: 'tabindex',
  formAction: 'formaction',
  formMethod: 'formmethod',
  formNoValidate: 'formnovalidate',
  formTarget: 'formtarget',
  dateTime: 'datetime',
};

const SVG_ATTR_ALIASES: Readonly<Record<string, string>> = {
  className: 'class',
  fillOpacity: 'fill-opacity',
  fillRule: 'fill-rule',
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
  strokeDasharray: 'stroke-dasharray',
  strokeDashoffset: 'stroke-dashoffset',
  strokeOpacity: 'stroke-opacity',
  clipPath: 'clip-path',
  clipRule: 'clip-rule',
  pathLength: 'pathLength',
};

function resolveDocument(explicit?: Document): Document {
  if (explicit) return explicit;
  if (typeof document !== 'undefined') return document;
  throw new Error('@tarsierjs/runtime-dom: a Document is required when no global document exists.');
}

function normalizeChildren(value: unknown): unknown[] {
  const result: unknown[] = [];
  const visit = (item: unknown): void => {
    if (Array.isArray(item)) {
      for (const entry of item) visit(entry);
      return;
    }
    if (item === null || item === undefined || typeof item === 'boolean') return;
    result.push(item);
  };
  visit(value);
  return result;
}

function eventNameForProp(name: string): string | null {
  if (name.length <= 2 || !name.startsWith('on')) return null;
  const code = name.charCodeAt(2);
  if (code < 65 || code > 90) return null;
  return name.slice(2).toLowerCase();
}

function isRefValue(value: unknown): value is Ref<Element> {
  return (
    typeof value === 'function' ||
    (typeof value === 'object' && value !== null && 'current' in value)
  );
}

function contextMapsEqual(left: RenderContext, right: RenderContext): boolean {
  if (left === right) return true;
  if (left.size !== right.size) return false;
  for (const [key, value] of left) {
    if (!right.has(key) || !Object.is(right.get(key), value)) return false;
  }
  return true;
}

function normalizeProps(props: Readonly<Record<string, unknown>>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(props)) {
    if (name === 'children' || name === 'key') continue;
    if (name === 'className') {
      if (!('class' in props)) result['class'] = value;
      continue;
    }
    if (name === 'htmlFor') {
      result['htmlFor'] = value;
      continue;
    }
    result[name] = value;
  }
  return result;
}

function setHtmlProp(element: Element, name: string, value: unknown): void {
  const alias = HTML_ATTR_ALIASES[name] ?? name;
  if (value === null || value === undefined) {
    if (name === 'value' && 'value' in element) {
      (element as unknown as { value: string }).value = '';
      return;
    }
    if (name === 'innerHTML') {
      (element as HTMLElement).innerHTML = '';
      return;
    }
    element.removeAttribute(alias);
    return;
  }
  if (name === 'value' && 'value' in element) {
    (element as unknown as { value: unknown }).value = value;
    return;
  }
  if (BOOLEAN_PROPERTIES.has(name) && name in element) {
    try {
      (element as unknown as Record<string, unknown>)[name] = Boolean(value);
      return;
    } catch {
      // Fall through to attribute handling.
    }
  }
  if (name in element) {
    try {
      (element as unknown as Record<string, unknown>)[name] = value;
      return;
    } catch {
      // Fall through to attribute handling.
    }
  }
  setAttribute(element, alias, value);
}

interface EventEntry {
  readonly raw: unknown;
  readonly dispose: () => void;
}

interface MountedState {
  readonly kind: 'text' | 'dynamic' | 'element' | 'fragment' | 'component' | 'provider';
  readonly key: string | number | undefined;
  update(value: unknown, context: RenderContext, owner: Owner): void;
  reparent(parent: Node): void;
  unmount(): void;
}

class TextState implements MountedState {
  readonly kind = 'text' as const;
  readonly key = undefined;
  private readonly node: Text;
  private value: string;

  constructor(parent: Node, before: Node | null, document: Document, value: string) {
    this.value = value;
    this.node = document.createTextNode(value);
    parent.insertBefore(this.node, before);
  }

  update(value: unknown): void {
    const next = String(value);
    if (next === this.value) return;
    this.value = next;
    this.node.data = next;
  }

  reparent(): void {
    // Text nodes do not keep a parent reference.
  }

  unmount(): void {
    this.node.parentNode?.removeChild(this.node);
  }
}

class ElementState implements MountedState {
  readonly kind = 'element' as const;
  readonly tag: string;
  readonly key: string | number | undefined;
  private readonly element: Element;
  private readonly document: Document;
  private readonly isSvg: boolean;
  private props: Record<string, unknown> = {};
  private children: MountedNode[] = [];
  private readonly listeners = new Map<string, EventEntry>();
  private readonly dynamicProps = new Map<
    string,
    { readonly raw: unknown; readonly dispose: () => void }
  >();
  private readonly owner: Owner;
  private refValue: Ref<Element> | null = null;

  constructor(
    parent: Node,
    before: Node | null,
    document: Document,
    tag: string,
    key: string | number | undefined,
    descriptor: RuntimeElement,
    context: RenderContext,
    owner: Owner,
  ) {
    this.tag = tag;
    this.key = key;
    this.document = document;
    this.owner = owner;
    this.isSvg = isSvgTag(tag);
    this.element = this.isSvg
      ? document.createElementNS(SVG_NAMESPACE, tag)
      : document.createElement(tag);
    parent.insertBefore(this.element, before);
    this.applyProps(normalizeProps(descriptor.props));
    this.children = reconcileChildren(
      this.element,
      null,
      this.children,
      descriptor.props['children'],
      this.document,
      context,
      owner,
    );
  }

  update(value: unknown, context: RenderContext, owner: Owner): void {
    void value;
    const descriptor = value as RuntimeElement;
    this.applyProps(normalizeProps(descriptor.props));
    this.children = reconcileChildren(
      this.element,
      null,
      this.children,
      descriptor.props['children'],
      this.document,
      context,
      owner,
    );
  }

  private applyProps(next: Record<string, unknown>): void {
    for (const name of Object.keys(this.props)) {
      if (!(name in next)) this.applyProp(name, undefined);
    }
    for (const [name, value] of Object.entries(next)) {
      if (name in this.props && Object.is(this.props[name], value)) continue;
      this.applyProp(name, value);
    }
    this.props = next;
  }

  private applyProp(name: string, value: unknown): void {
    const eventName = eventNameForProp(name);
    if (eventName !== null) {
      this.updateEvent(name, eventName, value);
      return;
    }
    if (name === 'ref') {
      this.updateRef(value);
      return;
    }

    const existingDynamic = this.dynamicProps.get(name);
    if (typeof value === 'function') {
      if (existingDynamic !== undefined && existingDynamic.raw === value) return;
      if (existingDynamic !== undefined) {
        existingDynamic.dispose();
        this.dynamicProps.delete(name);
      }
      const source = value as () => unknown;
      const dispose = runWithOwner(this.owner, () =>
        createRoot((disposeRoot) => {
          createEffect(() => {
            const resolved = source();
            this.applyConcreteProp(name, resolved);
          });
          return disposeRoot;
        }),
      );
      this.dynamicProps.set(name, { raw: value, dispose });
      return;
    }

    if (existingDynamic !== undefined) {
      existingDynamic.dispose();
      this.dynamicProps.delete(name);
    }
    this.applyConcreteProp(name, value);
  }

  private applyConcreteProp(name: string, value: unknown): void {
    if (name === 'class') {
      setClass(this.element, value as ClassValue);
      return;
    }
    if (name === 'style') {
      setStyle(this.element, value as StyleValue);
      return;
    }
    if (this.isSvg) {
      setAttribute(this.element, SVG_ATTR_ALIASES[name] ?? name, value);
      return;
    }
    setHtmlProp(this.element, name, value);
  }

  private updateEvent(name: string, eventName: string, value: unknown): void {
    const existing = this.listeners.get(name);
    if (existing && Object.is(existing.raw, value)) return;
    if (existing) {
      existing.dispose();
      this.listeners.delete(name);
    }
    if (typeof value === 'function' || Array.isArray(value)) {
      const dispose = addEventListener(this.element, eventName, value as EventListenerValue);
      this.listeners.set(name, { raw: value, dispose });
    }
  }

  private updateRef(value: unknown): void {
    if (this.refValue !== null && (!isRefValue(value) || this.refValue !== value)) {
      applyRef(null, this.refValue);
      this.refValue = null;
    }
    if (isRefValue(value) && this.refValue !== value) {
      this.refValue = value;
      applyRef(this.element, value);
    }
  }

  reparent(): void {
    // Element children are owned by the element itself.
  }

  unmount(): void {
    for (const entry of this.dynamicProps.values()) entry.dispose();
    this.dynamicProps.clear();
    for (let index = this.children.length - 1; index >= 0; index -= 1) {
      this.children[index]?.unmount();
    }
    this.children = [];
    for (const entry of this.listeners.values()) entry.dispose();
    this.listeners.clear();
    if (this.refValue !== null) {
      applyRef(null, this.refValue);
      this.refValue = null;
    }
    this.element.parentNode?.removeChild(this.element);
  }
}

class FragmentState implements MountedState {
  readonly kind = 'fragment' as const;
  readonly key: string | number | undefined;
  private parent: Node;
  private readonly before: Node;
  private readonly document: Document;
  private children: MountedNode[] = [];

  constructor(
    parent: Node,
    before: Node,
    document: Document,
    key: string | number | undefined,
    descriptor: RuntimeElement,
    context: RenderContext,
    owner: Owner,
  ) {
    this.parent = parent;
    this.before = before;
    this.document = document;
    this.key = key;
    this.update(descriptor, context, owner);
  }

  update(value: unknown, context: RenderContext, owner: Owner): void {
    const descriptor = value as RuntimeElement;
    this.children = reconcileChildren(
      this.parent,
      this.before,
      this.children,
      descriptor.props['children'],
      this.document,
      context,
      owner,
    );
  }

  reparent(parent: Node): void {
    this.parent = parent;
    for (const child of this.children) child.reparent(parent);
  }

  unmount(): void {
    for (let index = this.children.length - 1; index >= 0; index -= 1) {
      this.children[index]?.unmount();
    }
    this.children = [];
  }
}

class ProviderState implements MountedState {
  readonly kind = 'provider' as const;
  readonly key: string | number | undefined;
  private readonly providerId: symbol;
  private parent: Node;
  private readonly before: Node;
  private readonly document: Document;
  private readonly descriptorType: unknown;
  private parentContext: RenderContext | null = null;
  private childContext: RenderContext | null = null;
  private value: unknown;
  private hasValue = false;
  private children: MountedNode[] = [];

  constructor(
    parent: Node,
    before: Node,
    document: Document,
    descriptor: RuntimeElement,
    info: ContextProviderInfo,
    context: RenderContext,
    owner: Owner,
  ) {
    this.parent = parent;
    this.before = before;
    this.document = document;
    this.key = descriptor.key;
    this.providerId = info.contextId;
    this.descriptorType = descriptor.type;
    this.update(descriptor, context, owner);
  }

  update(value: unknown, context: RenderContext, owner: Owner): void {
    const descriptor = value as RuntimeElement;
    const nextValue = descriptor.props['value'];
    const parentChanged =
      this.parentContext === null || !contextMapsEqual(this.parentContext, context);
    const valueChanged = !this.hasValue || !Object.is(this.value, nextValue);

    if (parentChanged || valueChanged) {
      for (let index = this.children.length - 1; index >= 0; index -= 1) {
        this.children[index]?.unmount();
      }
      this.children = [];
      const map = new Map(context);
      map.set(this.providerId, nextValue);
      this.childContext = map;
      this.parentContext = context;
      this.value = nextValue;
      this.hasValue = true;
    }

    this.children = reconcileChildren(
      this.parent,
      this.before,
      this.children,
      descriptor.props['children'],
      this.document,
      this.childContext ?? context,
      owner,
    );
  }

  matches(info: ContextProviderInfo, type: unknown): boolean {
    return this.providerId === info.contextId && this.descriptorType === type;
  }

  reparent(parent: Node): void {
    this.parent = parent;
    for (const child of this.children) child.reparent(parent);
  }

  unmount(): void {
    for (let index = this.children.length - 1; index >= 0; index -= 1) {
      this.children[index]?.unmount();
    }
    this.children = [];
  }
}

class DynamicState implements MountedState {
  readonly kind = 'dynamic' as const;
  readonly key = undefined;
  private readonly owner: Owner;
  private readonly source: () => unknown;
  private readonly output: MountedNode;
  private readonly dispose: () => void;
  private context: RenderContext;

  constructor(
    parent: Node,
    before: Node | null,
    document: Document,
    source: () => unknown,
    context: RenderContext,
    owner: Owner,
  ) {
    this.owner = owner;
    this.source = source;
    this.context = context;
    this.output = new MountedNode(parent, before, document);

    this.dispose = runWithOwner(owner, () =>
      createRoot((disposeRoot) => {
        createEffect(() => {
          const value = this.source();
          runWithOwner(this.owner, () => {
            this.output.update(value, this.context, this.owner);
          });
        });
        return disposeRoot;
      }),
    );
  }

  update(): void {
    // Dynamic states are recreated when their parent re-renders.
  }

  reparent(parent: Node): void {
    this.output.reparent(parent);
  }

  unmount(): void {
    this.dispose();
    this.output.unmount();
  }
}

type ComponentFunction = (props: Record<string, unknown>) => TarsierElement | null;

class ComponentState implements MountedState {
  readonly kind = 'component' as const;
  readonly key: string | number | undefined;
  private readonly component: ComponentFunction;
  private readonly descriptorType: unknown;
  private readonly scope: ComponentScopeState;
  private readonly instanceOwner: Owner;
  private readonly disposeInstanceOwner: () => void;
  private readonly trigger: Accessor<number>;
  private readonly bump: Setter<number>;
  private readonly output: MountedNode;
  private props: Record<string, unknown>;
  private disposed = false;

  constructor(
    parent: Node,
    before: Node,
    document: Document,
    descriptor: RuntimeElement,
    context: RenderContext,
    parentOwner: Owner,
  ) {
    this.component = descriptor.type as unknown as ComponentFunction;
    this.descriptorType = descriptor.type;
    this.key = descriptor.key;
    this.props = descriptor.props;
    this.scope = createComponentScope(context);

    let instanceOwner: Owner | null = null;
    let disposeOwner: () => void = () => undefined;
    runWithOwner(parentOwner, () => {
      createRoot((dispose) => {
        disposeOwner = dispose;
        instanceOwner = getOwner();
        return null;
      });
    });
    if (instanceOwner === null) {
      throw new Error('@tarsierjs/runtime-dom: failed to create a component owner.');
    }
    this.instanceOwner = instanceOwner;
    this.disposeInstanceOwner = disposeOwner;

    const [trigger, bump] = createSignal(0);
    this.trigger = trigger;
    this.bump = bump;
    this.output = new MountedNode(parent, before, document);

    runWithOwner(this.instanceOwner, () => {
      createEffect(() => {
        this.trigger();
        this.renderOutput();
      });
    });
  }

  private renderOutput(): void {
    if (this.disposed) return;
    const rendered = runWithComponentScope(this.scope, () => this.component(this.props));
    if (rendered !== null && !isRuntimeElement(rendered)) {
      throw new Error('@tarsierjs/core: components must return a Tarsier element or null.');
    }
    runWithOwner(this.instanceOwner, () => {
      this.output.update(rendered, this.scope.contexts, this.instanceOwner);
    });

    if (!this.scope.mounted) {
      this.scope.mounted = true;
      const hooks = this.scope.mountHooks.splice(0);
      for (const hook of hooks) {
        runWithOwner(this.instanceOwner, hook);
      }
    }
  }

  update(value: unknown, context: RenderContext): void {
    void value;
    const descriptor = value as RuntimeElement;
    this.props = descriptor.props;
    this.scope.contexts = context;
    this.bump((current) => current + 1);
  }

  reparent(parent: Node): void {
    this.output.reparent(parent);
  }

  unmount(): void {
    if (this.disposed) return;
    this.disposed = true;
    let firstError: unknown;
    let hasError = false;
    try {
      this.disposeInstanceOwner();
    } catch (error) {
      hasError = true;
      firstError = error;
    }
    try {
      this.output.unmount();
    } catch (error) {
      if (!hasError) {
        hasError = true;
        firstError = error;
      }
    }
    if (hasError) throw firstError;
  }

  matchesType(type: unknown): boolean {
    return this.descriptorType === type;
  }
}

function reconcileChildren(
  parent: Node,
  before: Node | null,
  existing: MountedNode[],
  rawChildren: unknown,
  document: Document,
  context: RenderContext,
  owner: Owner,
): MountedNode[] {
  const next = normalizeChildren(rawChildren);
  const common = Math.min(next.length, existing.length);

  for (let index = 0; index < common; index += 1) {
    existing[index]?.update(next[index], context, owner);
  }

  if (next.length > existing.length) {
    for (let index = existing.length; index < next.length; index += 1) {
      const child = new MountedNode(parent, before, document);
      child.update(next[index], context, owner);
      existing.push(child);
    }
  } else if (existing.length > next.length) {
    for (let index = existing.length - 1; index >= next.length; index -= 1) {
      const child = existing[index];
      existing.pop();
      child?.unmount();
    }
  }

  return existing;
}

type ClassifiedValue =
  | { readonly kind: 'empty' }
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'dynamic'; readonly source: () => unknown }
  | { readonly kind: 'element'; readonly descriptor: RuntimeElement; readonly tag: string }
  | { readonly kind: 'fragment'; readonly descriptor: RuntimeElement }
  | {
      readonly kind: 'provider';
      readonly descriptor: RuntimeElement;
      readonly info: ContextProviderInfo;
    }
  | { readonly kind: 'component'; readonly descriptor: RuntimeElement };

function classifyValue(value: unknown): ClassifiedValue {
  if (value === null || value === undefined || typeof value === 'boolean') {
    return { kind: 'empty' };
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    return { kind: 'text', text: String(value) };
  }
  if (typeof value === 'function') {
    return { kind: 'dynamic', source: value as () => unknown };
  }
  if (Array.isArray(value)) {
    return {
      kind: 'fragment',
      descriptor: createElementDescriptor(Fragment, {
        children: value,
      }) as unknown as RuntimeElement,
    };
  }
  if (!isRuntimeElement(value)) {
    throw new Error('@tarsierjs/runtime-dom: unsupported render value.');
  }
  if (isFragmentType(value.type)) {
    return { kind: 'fragment', descriptor: value };
  }
  if (typeof value.type === 'string') {
    return { kind: 'element', descriptor: value, tag: value.type };
  }
  if (typeof value.type === 'function') {
    const provider = getContextProviderInfo(value.type);
    if (provider !== null) {
      return { kind: 'provider', descriptor: value, info: provider };
    }
    return { kind: 'component', descriptor: value };
  }
  throw new Error('@tarsierjs/runtime-dom: invalid element type.');
}

class MountedNode {
  private parent: Node;
  private readonly anchor: Text;
  private readonly document: Document;
  private state: MountedState | null = null;

  constructor(parent: Node, before: Node | null, document: Document) {
    this.parent = parent;
    this.document = document;
    this.anchor = document.createTextNode('');
    parent.insertBefore(this.anchor, before);
  }

  reparent(parent: Node): void {
    this.parent = parent;
    this.state?.reparent(parent);
  }

  update(value: unknown, context: RenderContext, owner: Owner): void {
    const next = classifyValue(value);

    if (next.kind === 'empty') {
      const current = this.state;
      this.state = null;
      current?.unmount();
      return;
    }

    const current = this.state;
    let canReuse = false;
    if (current !== null) {
      switch (next.kind) {
        case 'text':
          canReuse = current.kind === 'text';
          break;
        case 'element':
          canReuse =
            current.kind === 'element' &&
            (current as ElementState).tag === next.tag &&
            Object.is(current.key, next.descriptor.key);
          break;
        case 'fragment':
          canReuse = current.kind === 'fragment' && Object.is(current.key, next.descriptor.key);
          break;
        case 'provider':
          canReuse =
            current.kind === 'provider' &&
            (current as ProviderState).matches(next.info, next.descriptor.type) &&
            Object.is(current.key, next.descriptor.key);
          break;
        case 'component':
          canReuse =
            current.kind === 'component' &&
            (current as ComponentState).matchesType(next.descriptor.type) &&
            Object.is(current.key, next.descriptor.key);
          break;
      }
    }

    if (canReuse && current !== null) {
      const updateValue =
        next.kind === 'fragment' && Array.isArray(value) ? next.descriptor : value;
      current.update(updateValue, context, owner);
      return;
    }

    if (current !== null) {
      this.state = null;
      current.unmount();
    }

    let created: MountedState;
    switch (next.kind) {
      case 'text': {
        const state = new TextState(this.parent, this.anchor, this.document, next.text);
        this.state = state;
        return;
      }
      case 'dynamic': {
        created = new DynamicState(
          this.parent,
          this.anchor,
          this.document,
          next.source,
          context,
          owner,
        );
        break;
      }
      case 'element': {
        created = new ElementState(
          this.parent,
          this.anchor,
          this.document,
          next.tag,
          next.descriptor.key,
          next.descriptor,
          context,
          owner,
        );
        break;
      }
      case 'fragment': {
        created = new FragmentState(
          this.parent,
          this.anchor,
          this.document,
          next.descriptor.key,
          next.descriptor,
          context,
          owner,
        );
        break;
      }
      case 'provider': {
        created = new ProviderState(
          this.parent,
          this.anchor,
          this.document,
          next.descriptor,
          next.info,
          context,
          owner,
        );
        break;
      }
      case 'component': {
        created = new ComponentState(
          this.parent,
          this.anchor,
          this.document,
          next.descriptor,
          context,
          owner,
        );
        break;
      }
    }
    this.state = created;
  }

  unmount(): void {
    const current = this.state;
    this.state = null;
    current?.unmount();
    this.anchor.parentNode?.removeChild(this.anchor);
  }
}

const mountedHandles = new WeakMap<DomContainer, RenderHandle>();

interface RootMounted {
  readonly rootNode: MountedNode;
  readonly disposeRoot: () => void;
}

function createRootMounted(
  component: AnyComponent,
  container: Node,
  document: Document,
): RootMounted {
  const mounted = createRoot((dispose) => {
    const owner = getOwner();
    if (owner === null) {
      throw new Error('@tarsierjs/runtime-dom: failed to create the root owner.');
    }
    const node = new MountedNode(container, null, document);
    const context: RenderContext = new Map<symbol, unknown>();
    const descriptor = createElementDescriptor(
      component as Component<Record<string, unknown>>,
      {},
      undefined,
    );
    node.update(descriptor, context, owner);
    return { node, dispose };
  });
  return { rootNode: mounted.node, disposeRoot: mounted.dispose };
}

function createHandle(container: DomContainer, mounted: RootMounted): RenderHandle {
  let disposed = false;
  const handle: RenderHandle = {
    unmount(): void {
      if (disposed) return;
      disposed = true;
      let firstError: unknown;
      let hasError = false;
      try {
        mounted.rootNode.unmount();
      } catch (error) {
        hasError = true;
        firstError = error;
      }
      try {
        mounted.disposeRoot();
      } catch (error) {
        if (!hasError) {
          hasError = true;
          firstError = error;
        }
      }
      if (mountedHandles.get(container) === handle) {
        mountedHandles.delete(container);
      }
      if (hasError) throw firstError;
    },
  };
  return handle;
}

export function mountWithDocument(
  component: AnyComponent,
  container: DomContainer,
  documentOption?: Document,
): RenderHandle {
  const existing = mountedHandles.get(container);
  if (existing) existing.unmount();

  const document = documentOption ?? container.ownerDocument ?? resolveDocument();
  const mounted = createRootMounted(component, container, document);
  const handle = createHandle(container, mounted);
  mountedHandles.set(container, handle);
  return handle;
}

export function unmountFromContainer(container: DomContainer): void {
  mountedHandles.get(container)?.unmount();
}

interface HydrationMismatchInfo {
  readonly path: string;
  readonly expected: string;
  readonly actual: string;
}

interface HydrationOptionsLike {
  readonly recover?: boolean;
  readonly onMismatch?: (mismatch: HydrationMismatchInfo) => void;
}

function isDomContainer(value: unknown): value is DomContainer {
  if (typeof value !== 'object' || value === null) return false;
  const nodeType = (value as { nodeType?: unknown }).nodeType;
  return nodeType === 1 || nodeType === 11;
}

function significantChildNodes(parent: Node): Node[] {
  const nodes: Node[] = [];
  parent.childNodes.forEach((child) => {
    if (child.nodeType === 3 && (child.textContent ?? '').length === 0) return;
    nodes.push(child);
  });
  return nodes;
}

function nodeDescription(node: Node): string {
  if (node.nodeType === 1) return (node as Element).outerHTML;
  if (node.nodeType === 3) return JSON.stringify(node.textContent ?? '');
  return node.nodeName;
}

function attributeSignature(element: Element): string {
  return Array.from(element.attributes)
    .map((attribute) => `${attribute.name}="${attribute.value}"`)
    .sort()
    .join(' ');
}

function compareNodes(
  server: Node,
  client: Node,
  path: string,
  mismatches: HydrationMismatchInfo[],
): void {
  if (server.nodeType !== client.nodeType) {
    mismatches.push({ path, expected: nodeDescription(server), actual: nodeDescription(client) });
    return;
  }
  if (server.nodeType === 3) {
    const expected = server.textContent ?? '';
    const actual = client.textContent ?? '';
    if (expected !== actual) {
      mismatches.push({
        path,
        expected: JSON.stringify(expected),
        actual: JSON.stringify(actual),
      });
    }
    return;
  }
  if (server.nodeType !== 1) return;

  const serverElement = server as Element;
  const clientElement = client as Element;
  if (serverElement.tagName !== clientElement.tagName) {
    mismatches.push({
      path,
      expected: `<${serverElement.tagName.toLowerCase()}>`,
      actual: `<${clientElement.tagName.toLowerCase()}>`,
    });
    return;
  }

  const serverAttrs = attributeSignature(serverElement);
  const clientAttrs = attributeSignature(clientElement);
  if (serverAttrs !== clientAttrs) {
    mismatches.push({
      path: `${path}/@attributes`,
      expected: serverAttrs.length > 0 ? serverAttrs : '(none)',
      actual: clientAttrs.length > 0 ? clientAttrs : '(none)',
    });
  }

  const serverChildren = significantChildNodes(serverElement);
  const clientChildren = significantChildNodes(clientElement);
  const count = Math.max(serverChildren.length, clientChildren.length);
  for (let index = 0; index < count; index += 1) {
    const serverChild = serverChildren[index];
    const clientChild = clientChildren[index];
    const childPath = `${path}/${serverElement.tagName.toLowerCase()}[${index}]`;
    if (serverChild === undefined && clientChild !== undefined) {
      mismatches.push({
        path: childPath,
        expected: '(missing)',
        actual: nodeDescription(clientChild),
      });
    } else if (clientChild === undefined && serverChild !== undefined) {
      mismatches.push({
        path: childPath,
        expected: nodeDescription(serverChild),
        actual: '(missing)',
      });
    } else if (serverChild !== undefined && clientChild !== undefined) {
      compareNodes(serverChild, clientChild, childPath, mismatches);
    }
  }
}

function compareRoots(server: Node, client: Node, mismatches: HydrationMismatchInfo[]): void {
  const serverChildren = significantChildNodes(server);
  const clientChildren = significantChildNodes(client);
  const count = Math.max(serverChildren.length, clientChildren.length);
  for (let index = 0; index < count; index += 1) {
    const serverChild = serverChildren[index];
    const clientChild = clientChildren[index];
    const path = `/${index}`;
    if (serverChild === undefined && clientChild !== undefined) {
      mismatches.push({ path, expected: '(missing)', actual: nodeDescription(clientChild) });
    } else if (clientChild === undefined && serverChild !== undefined) {
      mismatches.push({ path, expected: nodeDescription(serverChild), actual: '(missing)' });
    } else if (serverChild !== undefined && clientChild !== undefined) {
      compareNodes(serverChild, clientChild, path, mismatches);
    }
  }
}

export function hydrateInContainer(
  component: AnyComponent,
  container: unknown,
  options?: HydrationOptionsLike,
): RenderHandle {
  if (!isDomContainer(container)) {
    throw new Error(
      '@tarsierjs/runtime-dom: hydrate() requires a DOM Element or DocumentFragment container.',
    );
  }
  const document = container.ownerDocument ?? resolveDocument();
  const existing = mountedHandles.get(container);
  if (existing) existing.unmount();

  const preview = document.createElement('div');
  const previewRoot = createRootMounted(component, preview, document);
  const mismatches: HydrationMismatchInfo[] = [];
  compareRoots(container, preview, mismatches);

  if (mismatches.length > 0) {
    for (const mismatch of mismatches) options?.onMismatch?.(mismatch);
    if (options?.recover !== true) {
      const first = mismatches[0];
      previewRoot.rootNode.unmount();
      previewRoot.disposeRoot();
      throw new Error(
        `@tarsierjs/runtime-dom: hydration mismatch at ${first?.path ?? '/'} (expected ${first?.expected ?? ''}, got ${first?.actual ?? ''}).`,
      );
    }
  }

  while (container.firstChild !== null) {
    container.removeChild(container.firstChild);
  }
  while (preview.firstChild !== null) {
    container.appendChild(preview.firstChild);
  }
  previewRoot.rootNode.reparent(container);

  const handle = createHandle(container, previewRoot);
  mountedHandles.set(container, handle);
  return handle;
}

const HYDRATE_HOOK_KEY = Symbol.for('tarsier.hydrate');
(globalThis as unknown as Record<symbol, unknown>)[HYDRATE_HOOK_KEY] = hydrateInContainer;
