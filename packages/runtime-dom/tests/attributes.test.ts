import { describe, expect, it } from 'vitest';
import { setAttribute, setClass, setProperty, setStyle } from '../src/index.js';

describe('attributes', () => {
  it('sets, updates, and removes attributes on an element', () => {
    const element = document.createElement('div');

    setAttribute(element, 'data-id', 42);
    expect(element.getAttribute('data-id')).toBe('42');

    setAttribute(element, 'hidden', true);
    expect(element.hasAttribute('hidden')).toBe(true);

    setAttribute(element, 'data-id', null);
    expect(element.hasAttribute('data-id')).toBe(false);

    setAttribute(element, 'disabled', false);
    expect(element.hasAttribute('disabled')).toBe(false);

    setAttribute(element, 'hidden', undefined);
    expect(element.hasAttribute('hidden')).toBe(false);
  });

  it('assigns DOM properties when appropriate', () => {
    const input = document.createElement('input');
    setProperty(input, 'value', 'tarsier');
    expect(input.value).toBe('tarsier');

    setProperty(input, 'disabled', true);
    expect(input.disabled).toBe(true);

    setProperty(input, 'data-label', 'custom');
    expect(input.getAttribute('data-label')).toBe('custom');
  });

  it('reconciles string, array, and object class values', () => {
    const element = document.createElement('div');

    setClass(element, 'one two');
    expect(element.getAttribute('class')).toBe('one two');

    setClass(element, ['three', 'four', '']);
    expect(element.getAttribute('class')).toBe('three four');

    setClass(element, { active: true, hidden: false, selected: true });
    expect(element.getAttribute('class')).toBe('active selected');

    setClass(element, null);
    expect(element.hasAttribute('class')).toBe(false);
  });

  it('reconciles string and object style values', () => {
    const element = document.createElement('div');

    setStyle(element, 'color: tomato; padding: 4px');
    expect(element.style.color).toBe('tomato');
    expect(element.style.padding).toBe('4px');

    setStyle(element, { color: 'navy', fontSize: 16, margin: null, opacity: 0.5 });
    expect(element.style.color).toBe('navy');
    expect(element.style.fontSize).toBe('16px');
    expect(element.style.opacity).toBe('0.5');
    expect(element.style.margin).toBe('');

    setStyle(element, null);
    expect(element.style.cssText).toBe('');
  });
});
