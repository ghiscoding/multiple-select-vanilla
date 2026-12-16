// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createDomElement, createDomStructure, emptyElement, htmlDecode, toggleElement } from '../utils/domUtils.js';

describe('DOM utilities', () => {
  it('creates nested elements with properties and attributes', () => {
    const parent = document.createElement('div');
    const row = createDomStructure(
      {
        tagName: 'li',
        props: { className: 'item', dataset: { key: 'a' } },
        attrs: { role: 'option' },
        children: [{ tagName: 'span', props: { textContent: 'Label' } }],
      },
      parent,
    );
    expect(parent.firstElementChild).toBe(row);
    expect(row.dataset.key).toBe('a');
    expect(row.getAttribute('role')).toBe('option');
    expect(row.textContent).toBe('Label');
    expect(emptyElement(parent)).toBe(parent);
    expect(parent.children).toHaveLength(0);
  });

  it('rejects unsafe element and nested properties', () => {
    expect(() => createDomElement('div', JSON.parse('{"__proto__":{}}'))).toThrow(TypeError);
    expect(() => createDomElement('div', { dataset: JSON.parse('{"constructor":"x"}') })).toThrow(TypeError);
  });

  it('decodes entities and retains plain text and line break behavior', () => {
    expect(htmlDecode('Crème 🦄')).toBe('Crème 🦄');
    expect(htmlDecode('A &amp; B')).toBe('A & B');
    expect(htmlDecode('A\r\nB')).toBe('A\nB');
    expect(htmlDecode(0)).toBe('0');
    expect(htmlDecode()).toBe('');
  });

  it('toggles visibility or sets an explicit display state', () => {
    const element = document.createElement('div');
    toggleElement(element);
    expect(element.style.display).toBe('none');
    toggleElement(element);
    expect(element.style.display).toBe('block');
    toggleElement(element, false);
    expect(element.style.display).toBe('none');
  });
});
