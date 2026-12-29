// Core component and element types.
//
// This module is intentionally DOM-free so platform-neutral packages such as
// @tarsierjs/server-renderer can import it without pulling in browser-only
// types. Typed HTML/SVG intrinsic elements live in the JSX namespace exported
// from `@tarsierjs/core/jsx-runtime`.

declare const TARSIER_ELEMENT_BRAND: unique symbol;

/**
 * Opaque handle for a Tarsier.js element. The runtime representation is not
 * part of the public type contract yet.
 */
export interface TarsierElement {
  readonly [TARSIER_ELEMENT_BRAND]: true;
}

/** Values a component may return. */
export type ComponentReturn = TarsierElement | null;

/** Props for a component that declares no props. */
export type EmptyProps = Readonly<Record<string, never>>;

/** Any function component, regardless of its declared props. */
export type AnyComponent = (props: never) => ComponentReturn;

/** A Tarsier.js function component. */
export type Component<P extends object = EmptyProps> = (props: P) => ComponentReturn;

/** Extracts the props type of a component. */
export type ComponentProps<C extends AnyComponent> = C extends Component<infer P> ? P : never;

/** A single renderable child value. */
export type ComponentChild = TarsierElement | string | number | boolean | null | undefined;

/** One child or a list of children. */
export type ComponentChildren = ComponentChild | readonly ComponentChild[];

/** Style object accepted by the `style` attribute. */
export interface CSSProperties {
  readonly [property: string]: string | number | null | undefined;
}

/** Value accepted by the `style` attribute: a CSS string or a style object. */
export type StyleValue = string | CSSProperties;

/** Arbitrary props object used by generic component utilities. */
export type Props = Readonly<Record<string, unknown>>;
