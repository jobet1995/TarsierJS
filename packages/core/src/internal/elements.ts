// Internal element descriptors shared by the JSX runtime and renderers.
import { Fragment } from '../jsx-runtime/fragment.js';
import type { AnyComponent, TarsierElement } from '../types/component.js';

/** Symbol identifying a Tarsier.js element descriptor at runtime. */
export const TARSIER_ELEMENT_TYPE: unique symbol = Symbol.for('tarsier.element');

/** Component or tag name accepted in an element descriptor. */
export type RuntimeElementType = string | AnyComponent | typeof Fragment;

/**
 * Runtime representation of a Tarsier.js element. The public `TarsierElement`
 * interface is intentionally opaque; renderers consume this internal shape.
 */
export interface RuntimeElement {
  readonly $$typeof: typeof TARSIER_ELEMENT_TYPE;
  readonly type: RuntimeElementType;
  readonly props: Readonly<Record<string, unknown>>;
  readonly key: string | number | undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Creates a normalized element descriptor. */
export function createElementDescriptor(
  type: RuntimeElementType,
  props: unknown,
  key?: string | number,
): TarsierElement {
  const source = isRecord(props) ? props : {};
  const propKey = source['key'];
  const resolvedKey =
    key !== undefined
      ? key
      : typeof propKey === 'string' || typeof propKey === 'number'
        ? propKey
        : undefined;

  const normalizedProps: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(source)) {
    if (name === 'key') continue;
    normalizedProps[name] = value;
  }

  const element: RuntimeElement = {
    $$typeof: TARSIER_ELEMENT_TYPE,
    type,
    props: normalizedProps,
    key: resolvedKey,
  };
  return element as unknown as TarsierElement;
}

/** Runtime type guard for element descriptors. */
export function isRuntimeElement(value: unknown): value is RuntimeElement {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { $$typeof?: unknown }).$$typeof === TARSIER_ELEMENT_TYPE
  );
}

/** Returns `true` when `type` is the Tarsier.js fragment marker. */
export function isFragmentType(type: unknown): type is typeof Fragment {
  return type === Fragment;
}

/** Creates a fragment descriptor with the supplied children. */
export function createFragmentDescriptor(children: unknown): TarsierElement {
  return createElementDescriptor(Fragment, { children });
}
