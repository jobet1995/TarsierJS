// DOM element creation helper.
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

const SVG_TAGS = new Set([
  'svg',
  'animate',
  'animateMotion',
  'animateTransform',
  'circle',
  'clipPath',
  'defs',
  'desc',
  'ellipse',
  'feBlend',
  'feColorMatrix',
  'feComponentTransfer',
  'feComposite',
  'feConvolveMatrix',
  'feDiffuseLighting',
  'feDisplacementMap',
  'feDistantLight',
  'feDropShadow',
  'feFlood',
  'feFuncA',
  'feFuncB',
  'feFuncG',
  'feFuncR',
  'feGaussianBlur',
  'feImage',
  'feMerge',
  'feMergeNode',
  'feMorphology',
  'feOffset',
  'fePointLight',
  'feSpecularLighting',
  'feSpotLight',
  'feTile',
  'feTurbulence',
  'filter',
  'foreignObject',
  'g',
  'image',
  'line',
  'linearGradient',
  'marker',
  'mask',
  'metadata',
  'mpath',
  'path',
  'pattern',
  'polygon',
  'polyline',
  'radialGradient',
  'rect',
  'set',
  'stop',
  'switch',
  'symbol',
  'textPath',
  'tspan',
  'use',
  'view',
]);

function resolveDocument(explicit?: Document): Document {
  if (explicit) return explicit;
  if (typeof document !== 'undefined') return document;
  throw new Error('@tarsierjs/runtime-dom: a Document is required when no global document exists.');
}

/** Returns `true` for tag names that live in the SVG namespace. */
export function isSvgTag(tagName: string): boolean {
  return SVG_TAGS.has(tagName);
}

/** Creates an HTML or SVG element using the supplied document. */
export function createElement(tagName: string, document?: Document): Element {
  const doc = resolveDocument(document);
  if (isSvgTag(tagName)) {
    return doc.createElementNS(SVG_NAMESPACE, tagName);
  }
  return doc.createElement(tagName);
}
