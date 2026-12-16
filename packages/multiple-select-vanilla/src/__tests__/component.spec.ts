// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { multipleSelect } from '../multiple-select.js';
import type { MultipleSelectInstance } from '../MultipleSelectInstance.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('multiple select', () => {
  it('returns values for a large selected group and formats its text', () => {
    document.body.innerHTML = '<select multiple></select>';
    const instance = multipleSelect('select', { data: [] }) as MultipleSelectInstance;
    const children = Array.from({ length: 150000 }, (_, i) => ({ text: `Item ${i}`, value: i, selected: true }));
    // Data remains mutable after initialization, including optgroup children.
    instance.setData([{ type: 'optgroup', label: 'Large', children: children.slice(0, 1) }]);
    const group = (instance.getData() as any[])[0];
    group.children = children;
    const values = instance.getSelects();
    expect(values).toHaveLength(150000);
    expect(values[0]).toBe(0);
    expect(values[149999]).toBe(149999);
    group.children = children.slice(0, 2);
    expect(instance.getSelects('text')).toEqual(['[Large: Item 0, Item 1]']);
    instance.destroy();
  });

  it('synchronizes selections and emits native and callback events', () => {
    document.body.innerHTML = '<select multiple><option value="a">Alpha</option><option value="b">Beta</option></select>';
    const select = document.querySelector('select')!;
    const change = vi.fn();
    const click = vi.fn();
    select.addEventListener('change', change);
    const instance = multipleSelect(select, { onClick: click }) as MultipleSelectInstance;
    const input = instance.getDropElement()!.querySelector<HTMLInputElement>('input[data-key="option_0"]')!;
    input.click();
    expect(instance.getSelects()).toEqual(['a']);
    expect(select.selectedOptions[0].value).toBe('a');
    expect(change).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    instance.destroy();
  });

  it('filters grouped options and selects only visible enabled options', () => {
    document.body.innerHTML =
      '<select multiple><optgroup label="Group">\n<option value="a">Alpha</option>\n<option value="b">Beta</option>\n<option disabled value="c">Alpine</option>\n</optgroup></select>';
    const instance = multipleSelect('select', { filter: true }) as MultipleSelectInstance;
    const search = instance.getDropElement()!.querySelector<HTMLInputElement>('.ms-search input')!;
    search.value = 'al';
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 'l' }));
    instance.checkAll();
    expect(instance.getSelects()).toEqual(['a']);
    instance.setSelects(['Beta'], 'text');
    expect(instance.getSelects()).toEqual(['b']);
    instance.destroy();
  });

  it('updates select-all state when replacing selected data', () => {
    document.body.innerHTML = '<select multiple></select>';
    const instance = multipleSelect('select', { data: ['A', 'B'] }) as MultipleSelectInstance;
    instance.checkAll();
    instance.setData(['C']);
    const checkbox = instance.getDropElement()!.querySelector<HTMLInputElement>('.ms-select-all input')!;
    expect(checkbox.checked).toBe(false);
    expect(checkbox.getAttribute('aria-checked')).toBe('false');
    expect(instance.getSelects()).toEqual([]);
    instance.destroy();
  });

  it('selects decoded text without creating a temporary div for each option', () => {
    document.body.innerHTML = '<select multiple></select>';
    const data = [
      { text: ' A &amp; B ', value: 'a' },
      { text: 'Second', value: 'b' },
    ];
    const instance = multipleSelect('select', { data }) as MultipleSelectInstance;
    const create = vi.spyOn(document, 'createElement');
    instance.setSelects(['A & B'], 'text');
    expect(instance.getSelects()).toEqual(['a']);
    expect(create.mock.calls.filter(([tag]) => tag === 'div')).toHaveLength(0);
    create.mockRestore();
    instance.destroy();
  });

  it('uses sanitized HTML text when selecting by text', () => {
    document.body.innerHTML = '<select multiple></select>';
    const sanitizer = vi.fn((html: string) => html.replace('ignored', 'shown'));
    const instance = multipleSelect('select', {
      data: [
        { text: '<b>ignored</b>', value: 'a' },
        { text: '<i>Second</i>', value: 'b' },
      ],
      renderOptionLabelAsHtml: true,
      sanitizer,
    }) as MultipleSelectInstance;
    sanitizer.mockClear();
    instance.setSelects(['shown'], 'text');
    expect(instance.getSelects()).toEqual(['a']);
    expect(sanitizer.mock.calls.slice(0, 2)).toEqual([['<b>ignored</b>'], ['<i>Second</i>']]);
    instance.destroy();
  });

  it('checks, unchecks and inverts selections while preserving disabled options', () => {
    document.body.innerHTML =
      '<select multiple><option value="a">A</option><option value="b">B</option><option value="c" disabled>C</option></select>';
    const instance = multipleSelect('select') as MultipleSelectInstance;
    instance.check('a');
    expect(instance.getSelects()).toEqual(['a']);
    instance.checkAll();
    expect(instance.getSelects()).toEqual(['a', 'b']);
    instance.uncheck('a');
    expect(instance.getSelects()).toEqual(['b']);
    instance.checkInvert();
    expect(instance.getSelects()).toEqual(['a', 'c']);
    instance.destroy();
  });

  it('refreshes options and retains selection on the native element', () => {
    document.body.innerHTML = '<select multiple><option value="a">A</option><option value="b">B</option></select>';
    const instance = multipleSelect('select') as MultipleSelectInstance;
    instance.setSelects(['b']);
    instance.refreshOptions({ placeholder: 'Choose' });
    expect(instance.getSelects()).toEqual(['b']);
    expect(instance.getOptions().placeholder).toBe('Choose');
    instance.disable();
    expect(instance.getParentElement().querySelector<HTMLButtonElement>('button')!.disabled).toBe(true);
    instance.enable();
    expect(instance.getParentElement().querySelector<HTMLButtonElement>('button')!.disabled).toBe(false);
    instance.destroy();
  });

  it('opens, closes and tears down its dropdown', async () => {
    document.body.innerHTML = '<select><option>A</option></select>';
    Element.prototype.scrollIntoView = vi.fn();
    const instance = multipleSelect('select', { navigationHighlight: false }) as MultipleSelectInstance;
    await instance.open(null);
    expect(instance.getDropElement()!.style.display).toBe('block');
    instance.close();
    expect(instance.getDropElement()!.style.display).toBe('none');
    instance.destroy();
    expect(document.querySelector('.ms-parent')).toBeNull();
  });
});
