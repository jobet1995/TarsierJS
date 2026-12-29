// @vitest-environment happy-dom
import { jsx } from '@tarsierjs/core/jsx-runtime';
import { mount } from '@tarsierjs/runtime-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { Image, optimizeImage } from '../src/index.js';
import type { ImageProps } from '../src/index.js';

const containers: HTMLElement[] = [];

afterEach(() => {
  for (const container of containers) container.remove();
  containers.length = 0;
});

function renderImage(props: ImageProps): HTMLImageElement {
  const container = document.createElement('div');
  document.body.appendChild(container);
  containers.push(container);
  const handle = mount(() => jsx(Image, props), container);
  const image = container.querySelector('img');
  if (image === null) {
    handle.unmount();
    throw new Error('Image did not render an <img> element');
  }
  // Unmount in a microtask-free way after reading attributes in callers is not
  // needed; the container cleanup removes the handle with the document node.
  return image;
}

describe('image', () => {
  it('Image requires alt text and sets intrinsic width/height attributes', () => {
    expect(() => Image({ src: '/hero.png' } as ImageProps)).toThrowError(/alt/);
    expect(() => Image({ src: '/hero.png', alt: undefined } as unknown as ImageProps)).toThrowError(
      /alt/,
    );
    expect(() => Image({ src: '', alt: 'Hero' })).toThrowError(/src/);
    expect(() => Image({ src: '/hero.png', alt: 'Hero', width: 0 })).toThrowError(/width/);

    const image = renderImage({
      src: '/hero.png',
      alt: 'Hero at dusk',
      width: 1200,
      height: 630,
    });
    expect(image.getAttribute('src')).toBe('/hero.png');
    expect(image.getAttribute('alt')).toBe('Hero at dusk');
    expect(image.getAttribute('width')).toBe('1200');
    expect(image.getAttribute('height')).toBe('630');

    const decorative = renderImage({ src: '/decorative.png', alt: '' });
    expect(decorative.getAttribute('alt')).toBe('');
  });

  it('Image defaults to lazy loading and switches to eager for priority images', () => {
    const lazyImage = renderImage({
      src: '/hero.png',
      alt: 'Hero',
      decoding: 'sync',
      class: 'hero-image',
    });
    expect(lazyImage.getAttribute('loading')).toBe('lazy');
    expect(lazyImage.getAttribute('decoding')).toBe('sync');
    expect(lazyImage.getAttribute('class')).toBe('hero-image');
    expect(lazyImage.getAttribute('fetchpriority')).toBeNull();

    const eagerImage = renderImage({
      src: '/hero.png',
      alt: 'Hero',
      priority: true,
    });
    expect(eagerImage.getAttribute('loading')).toBe('eager');
    expect(eagerImage.getAttribute('decoding')).toBe('async');
    expect(eagerImage.getAttribute('fetchpriority')).toBe('high');

    const eagerExplicit = renderImage({
      src: '/hero.png',
      alt: 'Hero',
      loading: 'eager',
    });
    expect(eagerExplicit.getAttribute('loading')).toBe('eager');
  });

  it('Image renders srcset/sizes from the generated image manifest', async () => {
    const result = await optimizeImage('/hero.png', {
      widths: [400, 800],
      formats: ['avif', 'webp'],
      quality: 72,
    });
    const image = renderImage({
      src: '/hero.png',
      alt: 'Hero',
      sizes: '(min-width: 800px) 50vw, 100vw',
    });

    expect(image.getAttribute('src')).toBe(result.src);
    expect(image.getAttribute('srcset')).toBe(result.srcset);
    expect(image.getAttribute('sizes')).toBe('(min-width: 800px) 50vw, 100vw');
    expect(image.getAttribute('srcset')).toContain('400w');
    expect(image.getAttribute('srcset')).toContain('800w');
    expect(image.getAttribute('srcset')).toContain('.avif');
    expect(image.getAttribute('srcset')).toContain('.webp');
    expect(image.getAttribute('width')).toBe('800');

    const plain = renderImage({
      src: '/unoptimized.png',
      alt: 'Plain',
      sizes: '100vw',
    });
    expect(plain.getAttribute('src')).toBe('/unoptimized.png');
    expect(plain.getAttribute('srcset')).toBeNull();
    expect(plain.getAttribute('sizes')).toBe('100vw');
  });

  it('optimizeImage emits AVIF/WebP variants at configured widths', async () => {
    const result = await optimizeImage('/images/hero.png', {
      formats: ['avif', 'webp'],
      widths: [800, 400],
      quality: 65,
    });
    expect(result.width).toBe(800);
    expect(result.height).toBeGreaterThan(0);
    const entries = result.srcset.split(', ');
    expect(entries).toHaveLength(4);
    expect(result.srcset).toContain('/images/hero-400.');
    expect(result.srcset).toContain('/images/hero-800.');
    expect(entries.some((entry) => entry.endsWith('400w') && entry.includes('.avif'))).toBe(true);
    expect(entries.some((entry) => entry.endsWith('800w') && entry.includes('.avif'))).toBe(true);
    expect(entries.some((entry) => entry.endsWith('400w') && entry.includes('.webp'))).toBe(true);
    expect(entries.some((entry) => entry.endsWith('800w') && entry.includes('.webp'))).toBe(true);
    expect(result.src).toMatch(/\/images\/hero-800\.[0-9a-f]{12}\.webp$/);

    const defaults = await optimizeImage('/images/hero.png');
    expect(defaults.srcset).toContain('.avif');
    expect(defaults.srcset).toContain('.webp');
    expect(defaults.srcset).toContain('.png');
    expect(defaults.width).toBe(1920);

    const sized = await optimizeImage('/images/banner-1200x630.png', {
      widths: [600],
      formats: ['webp'],
    });
    expect(sized.height).toBe(315);

    await expect(optimizeImage('')).rejects.toThrowError(/source/);
    await expect(optimizeImage('/hero.png', { widths: [0, 400] })).rejects.toThrowError(/width/);
    await expect(optimizeImage('/hero.png', { formats: ['gif' as 'png'] })).rejects.toThrowError(
      /format/,
    );
    await expect(optimizeImage('/hero.png', { quality: 101 })).rejects.toThrowError(/quality/);
  });

  it('optimizer output filenames are content-hashed and deterministic', async () => {
    const options = {
      formats: ['avif', 'webp'],
      widths: [400, 800],
      quality: 80,
    } as const;
    const first = await optimizeImage('/images/hero.png', options);
    const second = await optimizeImage('/images/hero.png', options);
    expect(second).toEqual(first);
    expect(first.src).toMatch(/hero-800\.[0-9a-f]{12}\.webp$/);
    expect(first.srcset).toMatch(/hero-400\.[0-9a-f]{12}\.avif 400w/);
    expect(first.srcset).toMatch(/hero-800\.[0-9a-f]{12}\.webp 800w/);

    const differentQuality = await optimizeImage('/images/hero.png', {
      ...options,
      quality: 81,
    });
    expect(differentQuality.src).not.toBe(first.src);
    expect(differentQuality.srcset).not.toBe(first.srcset);

    const differentSource = await optimizeImage('/images/other.png', options);
    expect(differentSource.src).not.toBe(first.src);
  });
});
