// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import {
  calculateAvailableSpace,
  classNameToList,
  convertItemRowToHtml,
  createDomElement,
  createDomStructure,
  emptyElement,
  findParent,
  getComputedSize,
  getOffset,
  getSize,
  htmlDecode,
  insertAfter,
  omitProp,
  toggleElement,
  windowScrollPosition,
} from '../utils/domUtils.js';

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

  it('creates structures with HTML props and converts rows without a tag name', () => {
    const element = createDomStructure({ tagName: 'div', props: { innerHTML: '<b>Label</b>' } });
    expect(element.innerHTML).toBe('<b>Label</b>');
    expect(convertItemRowToHtml({} as any).tagName).toBe('LI');
  });

  it('rejects unsafe element and nested properties', () => {
    expect(() => createDomElement('div', JSON.parse('{"__proto__":{}}'))).toThrow(TypeError);
    expect(() => createDomElement('div', { dataset: JSON.parse('{"constructor":"x"}') })).toThrow(TypeError);
  });

  it('decodes entities and retains plain text and line break behavior', () => {
    expect(htmlDecode('Crème 🦄')).toBe('Crème 🦄');
    expect(htmlDecode('A &amp; B')).toBe('A & B');
    expect(htmlDecode('caf&#233;')).toBe('café');
    expect(htmlDecode('A\r\nB')).toBe('A\nB');
    expect(htmlDecode(0)).toBe('0');
    expect(htmlDecode()).toBe('');
  });

  it('normalizes classes and finds a matching parent element', () => {
    expect(classNameToList('  first   second  ')).toEqual(['first', 'second']);
    const parent = document.createElement('section');
    parent.className = 'target';
    const child = document.createElement('span');
    parent.append(child);
    expect(findParent(child, 'section.target')).toBe(parent);
    expect(findParent(child, '.target')).toBe(parent);
    expect(findParent(child, 'article.target')).toBeNull();
  });

  it('calculates offsets and available viewport space', () => {
    const element = document.createElement('div');
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 20, 30, 40));
    const offset = getOffset(element);
    expect(offset).toEqual({ top: 20 + window.pageYOffset, bottom: 60, left: 10 + window.pageXOffset, right: 40 });
    expect(getOffset(null)).toEqual({ top: 0, bottom: 0, left: 0, right: 0 });
    expect(calculateAvailableSpace(element)).toEqual({
      top: 20,
      bottom: window.innerHeight - 20,
      left: 10,
      right: window.innerWidth - 10,
    });
    expect(windowScrollPosition()).toEqual({ left: window.pageXOffset, top: window.pageYOffset });
  });

  it('gets element sizes from styles, layout properties, and bounding boxes', () => {
    const element = document.createElement('div');
    Object.defineProperties(element, {
      offsetHeight: { value: 20 },
      scrollWidth: { value: 45 },
      clientWidth: { value: 30 },
    });
    expect(getSize(undefined, 'inner', 'height')).toBe(0);
    expect(getSize(element, 'outer', 'height')).toBe(20);
    expect(getSize(element, 'scroll', 'width')).toBe(45);
    expect(getSize(element, 'inner', 'width')).toBe(30);
    element.style.height = '31px';
    expect(getSize(element, 'inner', 'height')).toBe(31);

    const measuredByRect = document.createElement('div');
    vi.spyOn(measuredByRect, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 33, 22));
    expect(getSize(measuredByRect, 'inner', 'width')).toBe(33);
    expect(getComputedSize(measuredByRect, 'paddingLeft')).toBe(0);

    const hidden = document.createElement('div');
    hidden.style.display = 'inline';
    hidden.style.position = 'relative';
    vi.spyOn(hidden, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 0, 0));
    expect(getSize(hidden, 'inner', 'width')).toBe(0);
    expect(hidden.style.display).toBe('inline');
    expect(hidden.style.position).toBe('relative');
  });

  it('inserts siblings, omits a property, and handles empty elements', () => {
    const parent = document.createElement('div');
    const first = document.createElement('span');
    const second = document.createElement('span');
    const inserted = document.createElement('span');
    parent.append(first, second);
    insertAfter(first, inserted);
    expect([...parent.children]).toEqual([first, inserted, second]);
    expect(omitProp({ keep: true, remove: true }, 'remove')).toEqual({ keep: true });
    expect(emptyElement(null)).toBeNull();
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
