// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { Image, optimizeImage } from '../src/index.js';

describe('image', () => {
  it.todo('Image requires alt text and sets intrinsic width/height attributes');
  it.todo('Image defaults to lazy loading and switches to eager for priority images');
  it.todo('Image renders srcset/sizes from the generated image manifest');
  it.todo('optimizeImage emits AVIF/WebP variants at configured widths');
  it.todo('optimizer output filenames are content-hashed and deterministic');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => Image({ src: '/hero.png', alt: 'Hero' })).toThrowError(
      /Image is not implemented/i,
    );
    expect(() => optimizeImage('/hero.png')).toThrowError(/optimizeImage\(\) is not implemented/i);
  });
});
