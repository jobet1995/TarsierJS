// Automatic JSX runtime entry point for Tarsier.js.
//
// With `jsxImportSource: "@tarsier/core"`, TypeScript resolves JSX types from
// the module-scoped `JSX` namespace exported here. The runtime functions are
// placeholders and throw until the Phase 1 renderer lands.

import type {
  AnyComponent,
  ComponentChildren,
  StyleValue,
  TarsierElement,
} from '../types/component.js';

export { Fragment } from './fragment.js';
export { jsx, jsxs } from './jsx.js';

/**
 * Module-scoped JSX namespace for Tarsier.js.
 *
 * Keeping the namespace scoped to this module (rather than relying on a global)
 * lets Tarsier.js JSX coexist with other JSX-based libraries in one project.
 */
export declare namespace JSX {
  /** The value produced by a JSX expression. */
  type Element = TarsierElement;

  /** Anything accepted in a JSX tag position. */
  type ElementType = keyof IntrinsicElements | AnyComponent;

  /** Attributes accepted by every component. */
  interface IntrinsicAttributes {
    key?: string | number | undefined;
  }

  /** Tells TypeScript which prop receives JSX children. */
  interface ElementChildrenAttribute {
    children: ComponentChildren;
  }

  /** Event handler prop shape used by intrinsic elements. */
  type EventHandler<TEvent extends Event = Event> = (event: TEvent) => void;

  /**
   * Attribute names accepted by every intrinsic element.
   *
   * TODO(Phase 1): align the event-handler prop names with the event binding
   * model in `@tarsier/runtime-dom` once it is implemented.
   */
  interface BaseAttributes {
    key?: string | number | undefined;
    children?: ComponentChildren;
    class?: string | undefined;
    className?: string | undefined;
    style?: StyleValue | undefined;
    id?: string | undefined;
    title?: string | undefined;
    role?: string | undefined;
    tabIndex?: number | undefined;
    hidden?: boolean | undefined;
    lang?: string | undefined;
    dir?: 'ltr' | 'rtl' | 'auto' | undefined;
    draggable?: boolean | 'true' | 'false' | undefined;
    contentEditable?: boolean | 'true' | 'false' | 'plaintext-only' | undefined;
    spellcheck?: boolean | undefined;
    translate?: 'yes' | 'no' | undefined;
    slot?: string | undefined;
    part?: string | undefined;
    is?: string | undefined;
    onClick?: EventHandler<MouseEvent> | undefined;
    onDblClick?: EventHandler<MouseEvent> | undefined;
    onInput?: EventHandler<InputEvent> | undefined;
    onChange?: EventHandler<Event> | undefined;
    onKeyDown?: EventHandler<KeyboardEvent> | undefined;
    onKeyUp?: EventHandler<KeyboardEvent> | undefined;
    onKeyPress?: EventHandler<KeyboardEvent> | undefined;
    onSubmit?: EventHandler<SubmitEvent> | undefined;
    onReset?: EventHandler<Event> | undefined;
    onFocus?: EventHandler<FocusEvent> | undefined;
    onBlur?: EventHandler<FocusEvent> | undefined;
    onMouseDown?: EventHandler<MouseEvent> | undefined;
    onMouseUp?: EventHandler<MouseEvent> | undefined;
    onMouseMove?: EventHandler<MouseEvent> | undefined;
    onMouseEnter?: EventHandler<MouseEvent> | undefined;
    onMouseLeave?: EventHandler<MouseEvent> | undefined;
    onPointerDown?: EventHandler<PointerEvent> | undefined;
    onPointerMove?: EventHandler<PointerEvent> | undefined;
    onPointerUp?: EventHandler<PointerEvent> | undefined;
    onPointerCancel?: EventHandler<PointerEvent> | undefined;
    onTouchStart?: EventHandler<TouchEvent> | undefined;
    onTouchMove?: EventHandler<TouchEvent> | undefined;
    onTouchEnd?: EventHandler<TouchEvent> | undefined;
    [dataAttribute: `data-${string}`]: unknown;
    [ariaAttribute: `aria-${string}`]: string | number | boolean | undefined;
  }

  /** Attributes for `<a>`. */
  interface AnchorAttributes extends BaseAttributes {
    href?: string | undefined;
    target?: string | undefined;
    download?: string | boolean | undefined;
    rel?: string | undefined;
    hrefLang?: string | undefined;
    type?: string | undefined;
    referrerPolicy?: string | undefined;
    ping?: string | undefined;
  }

  /** Attributes for `<button>`. */
  interface ButtonAttributes extends BaseAttributes {
    disabled?: boolean | undefined;
    type?: 'button' | 'submit' | 'reset' | undefined;
    name?: string | undefined;
    value?: string | undefined;
    form?: string | undefined;
    formAction?: string | undefined;
    formMethod?: 'get' | 'post' | 'dialog' | undefined;
    formNoValidate?: boolean | undefined;
    formTarget?: string | undefined;
  }

  /** Supported `type` values for `<input>`. */
  type InputType =
    | 'button'
    | 'checkbox'
    | 'color'
    | 'date'
    | 'datetime-local'
    | 'email'
    | 'file'
    | 'hidden'
    | 'image'
    | 'month'
    | 'number'
    | 'password'
    | 'radio'
    | 'range'
    | 'reset'
    | 'search'
    | 'submit'
    | 'tel'
    | 'text'
    | 'time'
    | 'url'
    | 'week';

  /** Attributes for `<input>`. */
  interface InputAttributes extends BaseAttributes {
    accept?: string | undefined;
    alt?: string | undefined;
    autoComplete?: string | undefined;
    autoFocus?: boolean | undefined;
    checked?: boolean | undefined;
    disabled?: boolean | undefined;
    form?: string | undefined;
    max?: string | number | undefined;
    maxLength?: number | undefined;
    min?: string | number | undefined;
    minLength?: number | undefined;
    multiple?: boolean | undefined;
    name?: string | undefined;
    pattern?: string | undefined;
    placeholder?: string | undefined;
    readOnly?: boolean | undefined;
    required?: boolean | undefined;
    size?: number | undefined;
    src?: string | undefined;
    step?: string | number | undefined;
    type?: InputType | undefined;
    value?: string | number | readonly string[] | undefined;
  }

  /** Attributes for `<form>`. */
  interface FormAttributes extends BaseAttributes {
    action?: string | undefined;
    method?: 'get' | 'post' | 'dialog' | undefined;
    encType?: string | undefined;
    noValidate?: boolean | undefined;
    target?: string | undefined;
    name?: string | undefined;
    autoComplete?: string | undefined;
  }

  /** Attributes for `<img>`. */
  interface ImgAttributes extends BaseAttributes {
    src?: string | undefined;
    alt?: string | undefined;
    width?: number | string | undefined;
    height?: number | string | undefined;
    loading?: 'eager' | 'lazy' | undefined;
    decoding?: 'async' | 'auto' | 'sync' | undefined;
    srcSet?: string | undefined;
    sizes?: string | undefined;
    crossOrigin?: 'anonymous' | 'use-credentials' | '' | undefined;
    referrerPolicy?: string | undefined;
  }

  /** Attributes for `<label>`. */
  interface LabelAttributes extends BaseAttributes {
    for?: string | undefined;
    htmlFor?: string | undefined;
    form?: string | undefined;
  }

  /** Attributes for `<select>`. */
  interface SelectAttributes extends BaseAttributes {
    name?: string | undefined;
    multiple?: boolean | undefined;
    disabled?: boolean | undefined;
    required?: boolean | undefined;
    size?: number | undefined;
    value?: string | number | readonly string[] | undefined;
    autoComplete?: string | undefined;
    autoFocus?: boolean | undefined;
  }

  /** Attributes for `<option>`. */
  interface OptionAttributes extends BaseAttributes {
    value?: string | number | undefined;
    label?: string | undefined;
    selected?: boolean | undefined;
    disabled?: boolean | undefined;
  }

  /** Attributes for `<textarea>`. */
  interface TextareaAttributes extends BaseAttributes {
    name?: string | undefined;
    rows?: number | undefined;
    cols?: number | undefined;
    placeholder?: string | undefined;
    readOnly?: boolean | undefined;
    required?: boolean | undefined;
    disabled?: boolean | undefined;
    maxLength?: number | undefined;
    minLength?: number | undefined;
    wrap?: 'hard' | 'soft' | 'off' | undefined;
    value?: string | undefined;
    autoComplete?: string | undefined;
    autoFocus?: boolean | undefined;
  }

  /** Attributes shared by `<audio>`, `<video>`, and `<source>`. */
  interface MediaAttributes extends BaseAttributes {
    src?: string | undefined;
    controls?: boolean | undefined;
    autoPlay?: boolean | undefined;
    loop?: boolean | undefined;
    muted?: boolean | undefined;
    preload?: 'none' | 'metadata' | 'auto' | '' | undefined;
    poster?: string | undefined;
    width?: number | string | undefined;
    height?: number | string | undefined;
    crossOrigin?: 'anonymous' | 'use-credentials' | '' | undefined;
    type?: string | undefined;
  }

  /** Attributes for `<canvas>`. */
  interface CanvasAttributes extends BaseAttributes {
    width?: number | string | undefined;
    height?: number | string | undefined;
  }

  /** Attributes for `<meta>`. */
  interface MetaAttributes extends BaseAttributes {
    charset?: string | undefined;
    charSet?: string | undefined;
    name?: string | undefined;
    content?: string | undefined;
    httpEquiv?: string | undefined;
  }

  /** Attributes for `<link>`. */
  interface LinkTagAttributes extends BaseAttributes {
    rel?: string | undefined;
    href?: string | undefined;
    type?: string | undefined;
    media?: string | undefined;
    as?: string | undefined;
    crossOrigin?: 'anonymous' | 'use-credentials' | '' | undefined;
  }

  /** Attributes for `<script>`. */
  interface ScriptAttributes extends BaseAttributes {
    src?: string | undefined;
    type?: string | undefined;
    async?: boolean | undefined;
    defer?: boolean | undefined;
    noModule?: boolean | undefined;
    crossOrigin?: 'anonymous' | 'use-credentials' | '' | undefined;
    integrity?: string | undefined;
    nonce?: string | undefined;
  }

  /** Presentation and geometry attributes for SVG elements. */
  interface SVGAttributes extends BaseAttributes {
    xmlns?: string | undefined;
    width?: number | string | undefined;
    height?: number | string | undefined;
    viewBox?: string | undefined;
    preserveAspectRatio?: string | undefined;
    fill?: string | undefined;
    fillOpacity?: number | string | undefined;
    fillRule?: 'nonzero' | 'evenodd' | 'inherit' | undefined;
    stroke?: string | undefined;
    strokeWidth?: number | string | undefined;
    strokeLinecap?: 'butt' | 'round' | 'square' | 'inherit' | undefined;
    strokeLinejoin?: 'miter' | 'round' | 'bevel' | 'inherit' | undefined;
    strokeDasharray?: string | number | undefined;
    strokeDashoffset?: string | number | undefined;
    strokeOpacity?: number | string | undefined;
    opacity?: number | string | undefined;
    transform?: string | undefined;
    d?: string | undefined;
    cx?: number | string | undefined;
    cy?: number | string | undefined;
    r?: number | string | undefined;
    x?: number | string | undefined;
    y?: number | string | undefined;
    x1?: number | string | undefined;
    y1?: number | string | undefined;
    x2?: number | string | undefined;
    y2?: number | string | undefined;
    rx?: number | string | undefined;
    ry?: number | string | undefined;
    points?: string | undefined;
    pathLength?: number | undefined;
    clipPath?: string | undefined;
    clipRule?: 'nonzero' | 'evenodd' | 'inherit' | undefined;
    focusable?: boolean | 'true' | 'false' | undefined;
  }

  /** Attributes for the root `<svg>` element. */
  interface SVGSVGAttributes extends SVGAttributes {
    xmlns?: string | undefined;
    viewBox?: string | undefined;
  }

  /** Tags that receive specialised attribute types. */
  type KnownIntrinsicElements = {
    a: AnchorAttributes;
    audio: MediaAttributes;
    button: ButtonAttributes;
    canvas: CanvasAttributes;
    form: FormAttributes;
    img: ImgAttributes;
    input: InputAttributes;
    label: LabelAttributes;
    link: LinkTagAttributes;
    meta: MetaAttributes;
    option: OptionAttributes;
    script: ScriptAttributes;
    select: SelectAttributes;
    source: MediaAttributes;
    svg: SVGSVGAttributes;
    textarea: TextareaAttributes;
    video: MediaAttributes;
  };

  /**
   * Intrinsic elements for every standard HTML and SVG tag known to
   * TypeScript's DOM library. Tags with richer needs are specialised through
   * `KnownIntrinsicElements`; all remaining HTML tags accept `BaseAttributes`
   * and SVG tags accept `SVGAttributes`.
   */
  type IntrinsicElements = KnownIntrinsicElements & {
    [K in Exclude<keyof HTMLElementTagNameMap, keyof KnownIntrinsicElements>]: BaseAttributes;
  } & {
    [K in Exclude<keyof SVGElementTagNameMap, 'svg'>]: SVGAttributes;
  };
}
