// Platform-neutral server-side rendering internals.
import type { AnyComponent, Component } from '@jobet1995/core';
import {
  createComponentScope,
  createElementDescriptor,
  getContextProviderInfo,
  isFragmentType,
  isRuntimeElement,
  runWithComponentScope,
  type RuntimeElement,
} from '@jobet1995/core/internal';
import { escapeHtml } from './escape-html.js';

export type ServerRenderContext = ReadonlyMap<symbol, unknown>;

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

const ATTRIBUTE_ALIASES: Readonly<Record<string, string>> = {
  className: 'class',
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
  tabIndex: 'tabindex',
  formAction: 'formaction',
  formMethod: 'formmethod',
  formNoValidate: 'formnovalidate',
  formTarget: 'formtarget',
  dateTime: 'datetime',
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
};

const UNITLESS_PROPERTIES = new Set([
  'animationIterationCount',
  'columnCount',
  'fillOpacity',
  'flex',
  'flexGrow',
  'flexShrink',
  'floodOpacity',
  'fontWeight',
  'gridColumn',
  'gridRow',
  'lineHeight',
  'opacity',
  'order',
  'orphans',
  'stopOpacity',
  'strokeMiterlimit',
  'strokeOpacity',
  'strokeWidth',
  'tabSize',
  'widows',
  'zIndex',
  'zoom',
]);

function serializeClass(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    return value
      .map(serializeClass)
      .filter((part) => part.length > 0)
      .join(' ');
  }
  if (typeof value === 'object') {
    const classes: string[] = [];
    for (const [name, enabled] of Object.entries(value as Record<string, unknown>)) {
      if (enabled) classes.push(name);
    }
    return classes.join(' ');
  }
  return String(value);
}

function serializeStyle(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value !== 'object') return String(value);
  const declarations: string[] = [];
  for (const [name, raw] of Object.entries(value as Record<string, unknown>)) {
    if (raw === null || raw === undefined) continue;
    const property = name.startsWith('--')
      ? name
      : name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
    const serialized =
      typeof raw === 'number' && raw !== 0 && !UNITLESS_PROPERTIES.has(name)
        ? `${raw}px`
        : String(raw);
    declarations.push(`${property}: ${serialized}`);
  }
  return declarations.join('; ');
}

function serializeAttributes(props: Readonly<Record<string, unknown>>): string {
  let output = '';
  for (const [name, value] of Object.entries(props)) {
    if (name === 'children' || name === 'key' || name === 'ref' || name === 'innerHTML') continue;
    if (/^on[A-Z]/.test(name)) continue;

    if (name === 'class' || name === 'className') {
      const classes = serializeClass(value);
      if (classes.length > 0) output += ` class="${escapeHtml(classes)}"`;
      continue;
    }
    if (name === 'style') {
      const style = serializeStyle(value);
      if (style.length > 0) output += ` style="${escapeHtml(style)}"`;
      continue;
    }
    if (value === null || value === undefined || value === false) continue;

    const attributeName = ATTRIBUTE_ALIASES[name] ?? name;
    if (value === true) {
      output += ` ${attributeName}`;
      continue;
    }
    output += ` ${attributeName}="${escapeHtml(String(value))}"`;
  }
  return output;
}

function* renderValueChunks(value: unknown, context: ServerRenderContext): Generator<string> {
  if (value === null || value === undefined || typeof value === 'boolean') return;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    yield escapeHtml(String(value));
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) yield* renderValueChunks(item, context);
    return;
  }
  if (!isRuntimeElement(value)) {
    throw new Error('@jobet1995/server-renderer: unsupported render value.');
  }
  yield* renderElementChunks(value, context);
}

function* renderChildrenChunks(children: unknown, context: ServerRenderContext): Generator<string> {
  if (Array.isArray(children)) {
    for (const child of children) yield* renderValueChunks(child, context);
    return;
  }
  yield* renderValueChunks(children, context);
}

function* renderElementChunks(
  descriptor: RuntimeElement,
  context: ServerRenderContext,
): Generator<string> {
  if (isFragmentType(descriptor.type)) {
    yield* renderChildrenChunks(descriptor.props['children'], context);
    return;
  }

  if (typeof descriptor.type === 'string') {
    const tag = descriptor.type;
    yield `<${tag}${serializeAttributes(descriptor.props)}>`;
    if (VOID_TAGS.has(tag.toLowerCase())) return;
    yield* renderChildrenChunks(descriptor.props['children'], context);
    yield `</${tag}>`;
    return;
  }

  if (typeof descriptor.type === 'function') {
    const provider = getContextProviderInfo(descriptor.type);
    if (provider !== null) {
      const nextContext = new Map(context);
      nextContext.set(provider.contextId, descriptor.props['value']);
      yield* renderChildrenChunks(descriptor.props['children'], nextContext);
      return;
    }

    const scope = createComponentScope(context);
    const component = descriptor.type as Component<Record<string, unknown>>;
    const rendered = runWithComponentScope(scope, () => component(descriptor.props));
    scope.mounted = true;
    scope.mountHooks.splice(0);
    if (rendered !== null && !isRuntimeElement(rendered)) {
      throw new Error('@jobet1995/core: components must return a Tarsier element or null.');
    }
    yield* renderValueChunks(rendered, context);
    return;
  }

  throw new Error('@jobet1995/server-renderer: invalid element type.');
}

export function renderChunks(
  component: AnyComponent,
  context: ServerRenderContext,
): Generator<string> {
  const descriptor = createElementDescriptor(
    component as Component<Record<string, unknown>>,
    {},
    undefined,
  ) as unknown as RuntimeElement;
  return renderValueChunks(descriptor, context);
}

export function renderRootString(component: AnyComponent): string {
  let output = '';
  for (const chunk of renderChunks(component, new Map())) {
    output += chunk;
  }
  return output;
}
