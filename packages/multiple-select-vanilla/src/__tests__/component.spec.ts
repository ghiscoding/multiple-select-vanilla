// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { locales } from '../locales/all-locales.js';
import type { CollectionData } from '../models/interfaces.js';
import { multipleSelect } from '../multiple-select.js';
import type { MultipleSelectInstance } from '../MultipleSelectInstance.js';
import { cleanupTestDOM, mockScrollIntoView } from './test-helpers.js';

afterEach(cleanupTestDOM);

describe('multiple select', () => {
  it('renders boolean selection state for optional and numeric data selections', () => {
    document.body.innerHTML = '<select multiple></select>';
    const data: CollectionData = [
      { text: 'A', value: 'a' },
      { text: 'B', value: 'b' },
      { text: 'C', value: 'c', selected: 0 },
      { text: 'D', value: 'd', selected: 1 },
      { type: 'optgroup', label: 'Group', children: [{ text: 'E', value: 'e' }] },
    ];
    const instance = multipleSelect('select', { data }) as MultipleSelectInstance;
    try {
      instance.check('a');
      const drop = instance.getDropElement()!;
      for (const [key, selected] of [
        ['option_0', true],
        ['option_1', false],
        ['option_2', false],
        ['option_3', true],
        ['group_4', false],
        ['option_4_0', false],
      ] as const) {
        const row = drop.querySelector<HTMLElement>(`li[data-key="${key}"]`)!;
        expect(row.getAttribute('aria-selected')).toBe(String(selected));
        expect(row.classList.contains('selected')).toBe(selected);
        expect(row.querySelector<HTMLInputElement>('input')!.checked).toBe(selected);
      }
    } finally {
      instance.destroy();
    }
  });

  it('updates only changed selection attributes and repairs externally modified icons', () => {
    document.body.innerHTML =
      '<select multiple><option value="a">A</option><option value="b">B</option><option value="c">C</option></select>';
    const select = document.querySelector('select')!;
    const change = vi.fn();
    select.addEventListener('change', change);
    const instance = multipleSelect(select) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const unchanged = drop.querySelector<HTMLElement>('li[data-key="option_2"]')!;
    const icon = unchanged.querySelector<HTMLElement>('.ms-icon')!;
    const observer = new MutationObserver(() => {});
    observer.observe(unchanged, { attributes: true, subtree: true, attributeFilter: ['class', 'aria-selected'] });
    try {
      instance.check('a');
      expect(instance.getSelects()).toEqual(['a']);
      expect(change).toHaveBeenCalledOnce();
      expect(observer.takeRecords()).toHaveLength(0);

      const selected = drop.querySelector<HTMLElement>('li.selected')!;
      const selectedInput = selected.querySelector<HTMLInputElement>('input')!;
      const selectedIcon = selected.querySelector<HTMLElement>('.ms-icon')!;
      selectedInput.checked = false;
      selected.ariaSelected = 'false';
      selectedIcon.className = 'externally-modified';

      icon.className = 'externally-modified';
      unchanged.ariaSelected = 'true';
      observer.takeRecords();
      instance.check('b');
      expect(selectedInput.checked).toBe(true);
      expect(selected.classList.contains('selected')).toBe(true);
      expect(selected.ariaSelected).toBe('true');
      expect(selectedIcon.className).toBe('ms-icon ms-icon-check');
      expect(icon.className).toBe('ms-icon ms-icon-uncheck');
      expect(unchanged.ariaSelected).toBe('false');
      expect(change).toHaveBeenCalledTimes(2);
    } finally {
      observer.disconnect();
      instance.destroy();
    }
  });

  it('updates decoded selection summaries for each selection', () => {
    document.body.innerHTML = '<select multiple></select>';
    const instance = multipleSelect('select', {
      data: [
        { text: 'A &amp; one', value: 'a' },
        { text: 'B &amp; two', value: 'b' },
        { text: 'C &amp; three', value: 'c' },
      ],
      minimumCountSelected: 10,
      placeholder: 'Choose &amp; select',
    }) as MultipleSelectInstance;
    try {
      expect(instance.getParentElement().querySelector('.ms-choice span')?.textContent).toBe('Choose & select');
      for (const values of [
        ['a', 'b'],
        ['a', 'c'],
        ['b', 'c'],
        ['a', 'b', 'c'],
      ]) {
        instance.setSelects(values);
        expect(instance.getParentElement().querySelector('.ms-choice span')?.textContent).toBe(
          values.map(value => ({ a: 'A & one', b: 'B & two', c: 'C & three' })[value as 'a' | 'b' | 'c']).join(', '),
        );
      }
    } finally {
      instance.destroy();
    }
  });

  it('decodes mutable, duplicate, and primitive option labels by current row text', () => {
    document.body.innerHTML = '<select multiple></select>';
    const data = [
      { text: 'Shared &amp; label', value: 'a' },
      { text: 'Shared &amp; label', value: 'b' },
    ];
    const instance = multipleSelect('select', { data }) as MultipleSelectInstance;
    try {
      instance.setSelects(['Shared & label'], 'text');
      expect(instance.getSelects()).toEqual(['a', 'b']);

      data[0].text = 'Changed &amp; label';
      instance.setSelects(['Changed & label'], 'text');
      expect(instance.getSelects()).toEqual(['a']);
      instance.setSelects(['Shared & label'], 'text');
      expect(instance.getSelects()).toEqual(['b']);

      instance.setData([42, { text: 'Fresh &amp; label', value: 'fresh' }]);
      instance.setSelects(['42', 'Fresh & label'], 'text');
      expect(instance.getSelects()).toEqual([42, 'fresh']);

      instance.refresh();
      instance.setSelects(['42', 'Fresh & label'], 'text');
      expect(instance.getSelects()).toEqual([42, 'fresh']);
    } finally {
      instance.destroy();
    }
  });

  it('reuses decoded labels beyond the cache cap during repeated text selection', () => {
    document.body.innerHTML = '<select multiple></select>';
    const data = Array.from({ length: 3000 }, (_, index) => ({ text: `A &amp; ${index}`, value: String(index) }));
    const instance = multipleSelect('select', { data }) as MultipleSelectInstance;
    const originalCreateElement = document.createElement;
    let textareas = 0;
    document.createElement = ((tagName: string, ...args: any[]) => {
      if (tagName === 'textarea') {
        textareas++;
      }
      return originalCreateElement.call(document, tagName, ...args);
    }) as typeof document.createElement;

    try {
      instance.setSelects(['A & 2000'], 'text');
      textareas = 0;
      for (let i = 0; i < 5; i++) {
        instance.setSelects(['A & 2000'], 'text');
      }
      expect(textareas).toBe(0);
      expect(instance.getSelects()).toEqual(['2000']);
    } finally {
      document.createElement = originalCreateElement;
      instance.destroy();
    }
  });

  it('keeps option, optgroup, and Select All icons synchronized with selection', () => {
    document.body.innerHTML =
      '<select multiple><optgroup label="Group">\n<option selected value="a">A</option>\n<option value="b">B</option>\n</optgroup></select>';
    const onOptgroupClick = vi.fn();
    const instance = multipleSelect('select', { onOptgroupClick }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const group = drop.querySelector('[data-key="group_0"]')!;
    const selectAll = drop.querySelector('.ms-select-all')!;
    const option = drop.querySelector('input[value="b"]')!.closest('li')!;
    const icon = (row: Element) => row.querySelector('.icon-checkbox-container .ms-icon')?.className;
    try {
      expect(icon(group)).toBe('ms-icon ms-icon-partial-group');
      expect(icon(selectAll)).toBe('ms-icon ms-icon-partial-all');
      expect(group.getAttribute('aria-selected')).toBe('false');

      group.querySelector('input')!.click();
      expect(instance.getSelects()).toEqual(['a', 'b']);
      expect(icon(group)).toBe('ms-icon ms-icon-check');
      expect(icon(option)).toBe('ms-icon ms-icon-check');
      expect(icon(selectAll)).toBe('ms-icon ms-icon-check');
      expect(group.getAttribute('aria-selected')).toBe('true');
      expect(selectAll.querySelector('input')!.getAttribute('aria-checked')).toBe('true');
      expect(onOptgroupClick).toHaveBeenCalledOnce();

      instance.uncheck('b');
      expect(icon(group)).toBe('ms-icon ms-icon-partial-group');
      expect(icon(option)).toBe('ms-icon ms-icon-uncheck');
      expect(icon(selectAll)).toBe('ms-icon ms-icon-partial-all');
      instance.uncheckAll();
      expect(icon(group)).toBe('ms-icon ms-icon-uncheck');
      expect(icon(selectAll)).toBe('ms-icon ms-icon-uncheck');
    } finally {
      instance.destroy();
    }
  });

  it('renders the radio icon and moves it when the selection changes', () => {
    document.body.innerHTML = '<select><option selected value="a">A</option><option value="b">B</option></select>';
    const instance = multipleSelect('select', { singleRadio: true }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const icon = (key: string) => drop.querySelector(`li[data-key="${key}"] .icon-checkbox-container.radio .ms-icon`)?.className;
    try {
      expect(icon('option_0')).toBe('ms-icon ms-icon-radio');
      expect(icon('option_1')).toBe('ms-icon ms-icon-uncheck');
      instance.check('b');
      expect(icon('option_0')).toBe('ms-icon ms-icon-uncheck');
      expect(icon('option_1')).toBe('ms-icon ms-icon-radio');
    } finally {
      instance.destroy();
    }
  });

  it('keeps the configured dropdown width while lazy data is loading without a list', async () => {
    document.body.innerHTML = '<select multiple></select>';
    const lazyData = vi.fn();
    const instance = multipleSelect('select', { width: 160, autoAdjustDropWidthByTextSize: true, lazyData }) as MultipleSelectInstance;
    try {
      await instance.open(null);
      const drop = instance.getDropElement()!;
      expect(lazyData).toHaveBeenCalledOnce();
      expect(drop.querySelector('ul')).toBeNull();
      expect(drop.querySelector('.ms-loading')).not.toBeNull();
      expect(drop.style.width).toBe('160px');
    } finally {
      instance.destroy();
    }
  });

  it('ignores text in rows without an option label when sizing the dropdown', async () => {
    document.body.innerHTML = '<select></select>';
    const instance = multipleSelect('select', {
      data: ['Option'],
      width: 40,
      autoAdjustDropWidthByTextSize: true,
    }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const list = drop.querySelector('ul')!;
    const option = list.querySelector<HTMLLIElement>('li[data-key]')!;
    mockScrollIntoView(option);
    list.style.paddingLeft = '0px';
    Object.defineProperty(option.querySelector('label span'), 'offsetWidth', { value: 90 });

    const notice = document.createElement('li');
    const text = document.createElement('span');
    text.textContent = 'Status message';
    Object.defineProperty(text, 'offsetWidth', { value: 500 });
    notice.append(text);
    list.append(notice);

    try {
      await instance.open(null);
      expect(drop.style.width).toBe('90px');
    } finally {
      instance.destroy();
    }
  });

  it.each([
    { selectAllWidth: 90, expected: '170px' },
    { selectAllWidth: 180, expected: '180px' },
    { selectAllWidth: 90, minWidth: 190, expected: '190px' },
    { selectAllWidth: 90, maxWidth: 140, expected: '140px' },
    { selectAllWidth: 90, width: 240, expected: '240px' },
  ])('sizes the dropdown to $expected from rendered labels and width limits', async config => {
    document.body.innerHTML = '<select multiple></select>';
    const instance = multipleSelect('select', {
      data: ['', 'Short', 'Long label'],
      width: config.width ?? 40,
      minWidth: config.minWidth,
      maxWidth: config.maxWidth,
      autoAdjustDropWidthByTextSize: true,
    }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const list = drop.querySelector('ul')!;
    const selectAll = drop.querySelector<HTMLElement>('.ms-select-all')!;
    mockScrollIntoView(selectAll);
    Object.defineProperty(selectAll.querySelector('span'), 'clientWidth', { value: config.selectAllWidth });
    Object.defineProperties(list, { clientHeight: { value: 50 }, scrollHeight: { value: 100 } });
    const scrollbar = vi.spyOn(instance, 'getScrollbarWidth').mockReturnValue(15);

    const [, short, long] = list.querySelectorAll<HTMLElement>('li[data-key]');
    const shortLabel = short.querySelector('label')!;
    const shortText = short.querySelector('span')!;
    const longText = long.querySelector('span')!;
    list.style.paddingLeft = '4px';
    short.style.paddingLeft = '2px';
    shortLabel.style.paddingLeft = '3px';
    shortText.style.paddingLeft = '5px';
    Object.defineProperty(short.querySelector('.icon-checkbox-container'), 'offsetWidth', { value: 12 });
    Object.defineProperty(shortText, 'offsetWidth', { value: 80 });
    const measureLongText = vi.fn(() => 120);
    Object.defineProperty(longText, 'offsetWidth', { get: measureLongText });
    const longRowQuery = vi.spyOn(long, 'querySelector');
    try {
      await instance.open(null);
      expect(drop.style.width).toBe(config.expected);
      expect(scrollbar).toHaveBeenCalledOnce();
      expect(measureLongText).toHaveBeenCalledOnce();
      expect(longRowQuery).not.toHaveBeenCalledWith('.icon-checkbox-container');
    } finally {
      scrollbar.mockRestore();
      longRowQuery.mockRestore();
      instance.destroy();
    }
  });

  it.each([false, true])('wraps ArrowDown in infinite scroll when the last option is disabled=%s', async disabled => {
    document.body.innerHTML = '<select></select>';
    const instance = multipleSelect('select', {
      data: [
        { text: 'First', value: 'a' },
        { text: 'Last', value: 'b', disabled },
      ],
      infiniteScroll: true,
    }) as MultipleSelectInstance;
    const list = instance.getDropElement()!.querySelector('ul')!;
    for (const row of list.querySelectorAll('li[data-key]')) {
      mockScrollIntoView(row);
    }
    const arrowDown = () => list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    try {
      await instance.open(null);
      list.scrollTop = 20;
      arrowDown();
      if (!disabled) {
        expect(list.querySelector('li.highlighted')?.textContent).toBe('Last');
        arrowDown();
      }
      expect(list.scrollTop).toBe(0);
      expect(list.querySelector('li.highlighted')?.textContent).toBe('First');
    } finally {
      instance.destroy();
    }
  });

  it.each([
    { single: true, disabled: false, resizeRow: false },
    { single: true, disabled: true, resizeRow: false },
    { single: false, disabled: false, resizeRow: true },
  ])('moves back across a virtual cluster (single=$single, disabled=$disabled)', async ({ single, disabled, resizeRow }) => {
    document.body.innerHTML = single ? '<select></select>' : '<select multiple></select>';
    const rowHeight = 20;
    const clusterBoundary = 150 * rowHeight;
    const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(rowHeight);
    const rect = vi.spyOn(HTMLLIElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, rowHeight));
    mockScrollIntoView(HTMLElement.prototype);
    const instance = multipleSelect('select', {
      data: Array.from({ length: 300 }, (_, i) => ({ text: `Item ${i}`, value: i, disabled: disabled && i === 150 })),
      virtualScroll: true,
    }) as MultipleSelectInstance;
    const list = instance.getDropElement()!.querySelector('ul')!;
    const press = (key: string) => list.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    try {
      await instance.open(null);
      list.scrollTop = clusterBoundary;
      list.dispatchEvent(new Event('scroll'));
      expect(list.querySelector('li[data-key]')?.textContent).toBe('Item 150');
      if (!single) {
        press('ArrowDown');
        expect(list.querySelector('li.highlighted')?.textContent).toBe('Item 150');
      }
      press('ArrowDown');
      expect(list.querySelector('li.highlighted')?.textContent).toBe('Item 151');
      if (!disabled) {
        press('ArrowUp');
        expect(list.querySelector('li.highlighted')?.textContent).toBe('Item 150');
      }
      if (resizeRow) {
        // The row can change height after virtual scroll measures its initial size.
        rect.mockReturnValueOnce(new DOMRect(0, 0, 100, clusterBoundary));
      }
      press('ArrowUp');
      expect(list.scrollTop).toBe(resizeRow ? 10 : clusterBoundary - rowHeight);
      list.dispatchEvent(new Event('scroll'));
      expect(list.querySelector('li[data-key]')?.textContent).toBe('Item 0');
      const highlighted = list.querySelector<HTMLElement>('li.highlighted');
      expect(highlighted).not.toBeNull();
      expect(Number(highlighted!.dataset.key?.split('_')[1])).toBeLessThan(150);
    } finally {
      instance.destroy();
      height.mockRestore();
      rect.mockRestore();
    }
  });

  it('reuses cached virtual rows and keeps offscreen virtual selections current', () => {
    document.body.innerHTML = '<select multiple></select>';
    const rowHeight = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(20);
    const data = Array.from({ length: 600 }, (_, index) => ({ text: `Item ${index}`, value: String(index) }));
    const instance = multipleSelect('select', { data, virtualScroll: true }) as MultipleSelectInstance;
    const list = instance.getDropElement()!.querySelector('ul')!;

    try {
      const virtualRows = (instance as any).virtualScroll.rows as Array<{ props?: { dataset?: { key?: string } } }>;
      const changedRow = virtualRows[500];
      const unchangedRow = virtualRows[501];
      instance.check('500');
      const updatedVirtualRows = (instance as any).virtualScroll.rows as typeof virtualRows;
      expect(updatedVirtualRows).toBe(virtualRows);
      expect(updatedVirtualRows[500]).not.toBe(changedRow);
      expect(updatedVirtualRows[500].props?.dataset?.key).toBe('option_500');
      expect(updatedVirtualRows[501]).toBe(unchangedRow);

      list.scrollTop = 9000;
      list.dispatchEvent(new Event('scroll'));
      const selectedRow = list.querySelector<HTMLLIElement>('li[data-key="option_500"]');
      expect(selectedRow?.getAttribute('aria-selected')).toBe('true');
      expect(selectedRow?.querySelector<HTMLInputElement>('input')?.checked).toBe(true);
      expect(selectedRow?.querySelector('.ms-icon')?.className).toBe('ms-icon ms-icon-check');
    } finally {
      instance.destroy();
      rowHeight.mockRestore();
    }
  });

  it('rebuilds virtual rows when the list shape or data order changes', () => {
    document.body.innerHTML = '<select multiple></select>';
    const data = Array.from({ length: 220 }, (_, index) => ({ text: `Item ${index}`, value: String(index) }));
    const instance = multipleSelect('select', { data, virtualScroll: true }) as MultipleSelectInstance;

    try {
      instance.getOptions(false).infiniteScroll = true;
      instance.check('0');
      let virtualRows = (instance as any).virtualScroll.rows as Array<{ props?: { className?: string; dataset?: { key?: string } } }>;
      expect(virtualRows.some(row => row.props?.className === 'ms-infinite-option')).toBe(true);

      (instance as any).data.reverse();
      instance.check('1');
      virtualRows = (instance as any).virtualScroll.rows;
      expect(virtualRows[0].props?.dataset?.key).toBe('option_219');
    } finally {
      instance.destroy();
    }
  });

  it('keeps virtual optgroup rows on the full rebuild path', () => {
    document.body.innerHTML = '<select multiple></select>';
    const data = [
      ...Array.from({ length: 200 }, (_, index) => ({ text: `Item ${index}`, value: String(index) })),
      { type: 'optgroup', label: 'Empty', children: [] },
    ] as any;
    const instance = multipleSelect('select', { data, virtualScroll: true }) as MultipleSelectInstance;

    try {
      instance.check('0');
      const virtualRows = (instance as any).virtualScroll.rows as Array<{ props?: { dataset?: { key?: string } } }>;
      expect(virtualRows.some(row => row.props?.dataset?.key === 'group_200')).toBe(true);
      expect(instance.getSelects()).toEqual(['0']);
    } finally {
      instance.destroy();
    }
  });

  it('preserves sanitizer calls while refreshing virtual HTML labels', () => {
    document.body.innerHTML = '<select multiple></select>';
    const data = Array.from({ length: 210 }, (_, index) => ({ text: `Item ${index}`, value: String(index) }));
    const sanitizer = vi.fn((html: string) => html);
    const instance = multipleSelect('select', {
      data,
      virtualScroll: true,
      renderOptionLabelAsHtml: true,
      sanitizer,
    }) as MultipleSelectInstance;
    const callsBeforeSelection = sanitizer.mock.calls.length;

    try {
      instance.check('0');
      expect(sanitizer.mock.calls.length - callsBeforeSelection).toBeGreaterThanOrEqual(data.length);
    } finally {
      instance.destroy();
    }
  });

  it('moves the keyboard highlight with one option lookup per arrow key', async () => {
    document.body.innerHTML = '<select><option>A</option><option disabled>B</option><option>C</option></select>';
    const instance = multipleSelect('select') as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const list = drop.querySelector('ul')!;
    for (const row of list.querySelectorAll('li[data-key]')) {
      mockScrollIntoView(row);
    }
    await instance.open(null);
    const query = vi.spyOn(drop, 'querySelectorAll');
    try {
      const move = (key: string) => {
        query.mockClear();
        list.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
        expect(query.mock.calls.filter(([selector]) => selector.endsWith('ul li[data-key]'))).toHaveLength(1);
        return list.querySelector('li.highlighted')?.textContent;
      };
      expect(move('ArrowDown')).toBe('C');
      expect(move('ArrowUp')).toBe('A');
      expect(move('ArrowDown')).toBe('C');
      list.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(instance.getSelects()).toEqual(['C']);
    } finally {
      query.mockRestore();
      instance.destroy();
    }
  });

  it('keeps search listeners and replaces option listeners when filtering', () => {
    document.body.innerHTML = '<select multiple></select>';
    const onFilter = vi.fn();
    const onClose = vi.fn();
    const onClick = vi.fn();
    const instance = multipleSelect('select', {
      data: ['Alpha', 'Beta'],
      filter: true,
      onFilter,
      onClose,
      onClick,
    }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const search = drop.querySelector<HTMLInputElement>('.ms-search input')!;
    const oldOption = drop.querySelector<HTMLInputElement>('li input')!;
    const addListener = vi.spyOn(search, 'addEventListener');
    const removeListener = vi.spyOn(search, 'removeEventListener');
    try {
      for (const query of ['be', 'bet']) {
        search.value = query;
        search.dispatchEvent(new KeyboardEvent('keyup'));
      }
      expect(onFilter.mock.calls).toEqual([['be'], ['bet']]);
      expect(addListener).not.toHaveBeenCalled();
      expect(removeListener).not.toHaveBeenCalled();

      oldOption.click();
      expect(onClick).not.toHaveBeenCalled();
      drop.querySelector<HTMLInputElement>('li input')!.click();
      expect(onClick).toHaveBeenCalledOnce();
      expect(instance.getSelects()).toEqual(['Beta']);

      search.dispatchEvent(new KeyboardEvent('keydown', { code: 'Tab', shiftKey: true }));
      expect(onClose).toHaveBeenCalledExactlyOnceWith('key.shift+tab');
    } finally {
      addListener.mockRestore();
      removeListener.mockRestore();
      instance.destroy();
    }
  });

  it('moves the infinite scroll listener when setData replaces the list', () => {
    document.body.innerHTML = '<select multiple></select>';
    const instance = multipleSelect('select', { data: ['Alpha'], infiniteScroll: true }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const oldList = drop.querySelector('ul')!;
    const removeListener = vi.spyOn(oldList, 'removeEventListener');
    instance.setData(['Beta']);
    const newList = drop.querySelector('ul')!;
    expect(newList).not.toBe(oldList);
    expect(removeListener).toHaveBeenCalledWith('scroll', expect.any(Function), false);
    const removeReplacementListener = vi.spyOn(newList, 'removeEventListener');
    instance.destroy();
    expect(removeReplacementListener).toHaveBeenCalledWith('scroll', expect.any(Function), false);
  });

  it('resolves an infinite scroll event target once', () => {
    document.body.innerHTML = '<select multiple></select>';
    const instance = multipleSelect('select', { data: ['Alpha'], infiniteScroll: true, virtualScroll: false }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const list = drop.querySelector('ul')!;
    drop.querySelectorAll('li[data-key]').forEach(mockScrollIntoView);
    mockScrollIntoView(drop.querySelector('.ms-select-all')!);
    const getEventTarget = vi.spyOn(instance as any, 'getEventTarget').mockReturnValue(list);
    (instance as any).scrolledByMouse = true;

    try {
      (instance as any).infiniteScrollHandler({ target: list });
      expect(getEventTarget).toHaveBeenCalledOnce();
    } finally {
      instance.destroy();
    }
  });

  it('resolves a keydown event target once', () => {
    document.body.innerHTML = '<select></select>';
    const instance = multipleSelect('select', { data: ['Alpha'] }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const row = drop.querySelector<HTMLElement>('li[data-key]')!;
    const getEventTarget = vi.spyOn(instance as any, 'getEventTarget').mockReturnValue(row);

    try {
      drop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(getEventTarget).toHaveBeenCalledOnce();
    } finally {
      instance.destroy();
    }
  });

  it.each([
    { scenario: 'matching ordinary rows', optionCount: 2, query: 'target', clearSearch: false, expectedRows: 1, virtual: false },
    { scenario: 'no ordinary rows match', optionCount: 2, query: 'missing', clearSearch: false, expectedRows: 0, virtual: false },
    { scenario: 'empty ordinary search', optionCount: 2, query: '', clearSearch: false, expectedRows: 2, virtual: false },
    { scenario: 'cleared ordinary search', optionCount: 2, query: 'old', clearSearch: true, expectedRows: 2, virtual: false },
    { scenario: 'matching virtual rows', optionCount: 250, query: 'target', clearSearch: false, expectedRows: 220, virtual: true },
    { scenario: 'no virtual rows match', optionCount: 250, query: 'missing', clearSearch: false, expectedRows: 0, virtual: false },
    { scenario: 'empty virtual search', optionCount: 250, query: '', clearSearch: false, expectedRows: 250, virtual: true },
    { scenario: 'cleared virtual search', optionCount: 250, query: 'old', clearSearch: true, expectedRows: 250, virtual: true },
  ])('builds replacement rows once for $scenario', ({ optionCount, query, clearSearch, expectedRows, virtual }) => {
    document.body.innerHTML = '<select multiple></select>';
    const targetCount = optionCount > 200 ? optionCount - 30 : 1;
    const data = (prefix: string) =>
      Array.from({ length: optionCount }, (_, index) => ({
        text: `${prefix} ${index < targetCount ? 'target' : 'other'} ${index}`,
        value: `${prefix}-${index}`,
      }));
    const instance = multipleSelect('select', { data: data('Old'), filter: true, showSearchClear: true }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const search = drop.querySelector<HTMLInputElement>('.ms-search input')!;
    const searchText = clearSearch ? 'old' : query;
    if (searchText) {
      search.value = searchText;
      search.dispatchEvent(new KeyboardEvent('keyup'));
    }
    if (clearSearch) {
      mockScrollIntoView(HTMLElement.prototype);
      drop.querySelector<HTMLElement>('.ms-search .ms-icon-close')!.click();
    }
    const getListRows = vi.spyOn(instance as any, 'getListRows');

    try {
      instance.setData(data('New'));

      expect(getListRows).toHaveBeenCalledOnce();
      expect(search.value).toBe(clearSearch ? '' : query);
      expect((instance as any).data.filter((row: { visible: boolean }) => row.visible)).toHaveLength(expectedRows);
      expect(Boolean((instance as any).virtualScroll)).toBe(virtual);
    } finally {
      instance.destroy();
    }
  });

  it('preserves custom style and sanitizer callback order when setData reapplies a filter', () => {
    document.body.innerHTML = '<select multiple></select>';
    const callbacks: string[] = [];
    const instance = multipleSelect('select', {
      data: [
        { text: '<b>Old Alpha</b>', value: 'a' },
        { text: '<i>Old Beta</i>', value: 'b' },
      ],
      filter: true,
      renderOptionLabelAsHtml: true,
      sanitizer: html => {
        callbacks.push(`sanitize:${html}`);
        return html;
      },
      cssStyler: row => {
        callbacks.push(`style:${row.value}`);
        return null;
      },
      customFilter: filterOptions => {
        const text = 'text' in filterOptions ? filterOptions.text : '';
        const originalText = 'originalText' in filterOptions ? filterOptions.originalText : filterOptions.originalLabel;
        callbacks.push(`filter:${originalText}`);
        return text.includes(filterOptions.search);
      },
    }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const search = drop.querySelector<HTMLInputElement>('.ms-search input')!;
    search.value = 'alpha';
    search.dispatchEvent(new KeyboardEvent('keyup'));
    callbacks.length = 0;

    try {
      instance.setData(
        [
          { text: '<b>New Alpha</b>', value: 'a' },
          { text: '<i>New Beta</i>', value: 'b' },
        ],
        true,
      );

      expect(callbacks).toEqual([
        'sanitize:<b>New Alpha</b>',
        'style:a',
        'sanitize:<i>New Beta</i>',
        'style:b',
        'filter:<b>New Alpha</b>',
        'filter:<i>New Beta</i>',
        'sanitize:<b>New Alpha</b>',
        'style:a',
        'sanitize:',
      ]);
      expect(drop.querySelector<HTMLInputElement>('.ms-search input')?.value).toBe('alpha');
    } finally {
      instance.destroy();
    }
  });

  it.each([
    { data: [{ text: 'Replacement', value: 'replacement' }], expectedText: 'Replacement', expectedValue: 'replacement' },
    {
      data: [
        { text: 'Disabled', value: 'disabled', disabled: true },
        { text: 'Enabled', value: 'enabled' },
      ],
      expectedText: 'Enabled',
      expectedValue: 'enabled',
    },
  ])('reconciles the open keyboard highlight after setData', async ({ data, expectedText, expectedValue }) => {
    document.body.innerHTML = '<select></select>';
    const instance = multipleSelect('select', { data: ['A', 'B', 'C', 'D'] }) as MultipleSelectInstance;
    let list = instance.getDropElement()!.querySelector('ul')!;
    list.querySelectorAll('li[data-key]').forEach(mockScrollIntoView);

    try {
      await instance.open(null);
      for (let index = 0; index < 3; index++) {
        list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      }
      expect(list.querySelector('li.highlighted')?.textContent).toBe('D');

      instance.setData(data);
      list = instance.getDropElement()!.querySelector('ul')!;

      expect(list.querySelector('li.highlighted')?.textContent).toBe(expectedText);
      expect((instance as any)._currentSelectedElm?.isConnected).toBe(true);
      list.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(instance.getSelects()).toEqual([expectedValue]);
    } finally {
      instance.destroy();
    }
  });

  it('clears a stale keyboard highlight when setData replaces options with an empty list', async () => {
    document.body.innerHTML = '<select></select>';
    const instance = multipleSelect('select', { data: ['A'] }) as MultipleSelectInstance;
    let list = instance.getDropElement()!.querySelector('ul')!;
    list.querySelectorAll('li[data-key]').forEach(mockScrollIntoView);

    try {
      await instance.open(null);
      instance.setData([]);
      list = instance.getDropElement()!.querySelector('ul')!;
      expect((instance as any)._currentSelectedElm).toBeUndefined();
      expect(list.querySelector('.highlighted')).toBeNull();
      list.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(instance.getSelects()).toEqual([]);
    } finally {
      instance.destroy();
    }
  });

  it('clears the search and accepts filtered results after rebuilding the options', () => {
    document.body.innerHTML = '<select multiple></select>';
    const onFilterClear = vi.fn();
    const onClose = vi.fn();
    const instance = multipleSelect('select', {
      data: ['Alpha', 'Beta'],
      filter: true,
      showSearchClear: true,
      filterAcceptOnEnter: true,
      onFilterClear,
      onClose,
    }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const search = drop.querySelector<HTMLInputElement>('.ms-search input')!;
    const selectAll = drop.querySelector<HTMLElement>('.ms-select-all')!;
    mockScrollIntoView(selectAll);
    search.value = 'missing';
    search.dispatchEvent(new KeyboardEvent('keyup'));
    drop.querySelector<HTMLElement>('.ms-search .ms-icon-close')!.click();
    expect(search.value).toBe('');
    expect(drop.querySelectorAll('li[data-key]')).toHaveLength(2);
    expect(onFilterClear).toHaveBeenCalledOnce();

    search.value = 'bet';
    search.dispatchEvent(new KeyboardEvent('keyup'));
    search.dispatchEvent(new KeyboardEvent('keyup', { code: 'Enter' }));
    expect(instance.getSelects()).toEqual(['Beta']);
    expect(onClose).toHaveBeenCalledExactlyOnceWith('key.enter');
    instance.destroy();
  });

  it('releases clear-search icon listeners when setData rebuilds filter controls', () => {
    document.body.innerHTML = '<select multiple></select>';
    const onFilterClear = vi.fn();
    const instance = multipleSelect('select', {
      data: ['Apple'],
      filter: true,
      showSearchClear: true,
      onFilterClear,
    }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const firstIcon = drop.querySelector<HTMLElement>('.ms-search .ms-icon-close')!;

    try {
      instance.setData(['Apricot'], true);
      const secondIcon = drop.querySelector<HTMLElement>('.ms-search .ms-icon-close')!;
      expect(secondIcon).not.toBe(firstIcon);

      instance.setData(['Avocado'], true);
      const currentIcon = drop.querySelector<HTMLElement>('.ms-search .ms-icon-close')!;
      expect(currentIcon).not.toBe(secondIcon);
      drop.querySelectorAll('li[data-key]').forEach(mockScrollIntoView);
      mockScrollIntoView(drop.querySelector('.ms-select-all')!);

      firstIcon.click();
      secondIcon.click();
      expect(onFilterClear).not.toHaveBeenCalled();

      currentIcon.click();
      expect(onFilterClear).toHaveBeenCalledOnce();
    } finally {
      instance.destroy();
    }
  });

  it.each([
    { label: 'spaced value', text: 'Spaced', value: 'a b' },
    { label: 'Unicode value', text: 'Unicode', value: 'Café 雪' },
    { label: 'percent value', text: 'Percent', value: '50%' },
    { label: 'numeric value', text: 'Numeric', value: 42 },
  ])('selects the original $label after filtered Enter', ({ text, value }) => {
    document.body.innerHTML = '<select></select>';
    const instance = multipleSelect('select', {
      data: [{ text, value }],
      single: true,
      filter: true,
      filterAcceptOnEnter: true,
    }) as MultipleSelectInstance;
    const search = instance.getDropElement()!.querySelector<HTMLInputElement>('.ms-search input')!;
    search.value = text;
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 'x', code: 'KeyX' }));
    search.dispatchEvent(new KeyboardEvent('keyup', { code: 'Enter' }));
    expect(instance.getSelects()).toEqual([value]);
    instance.destroy();
  });

  it('stops at the first visible option when accepting a single-select search', () => {
    document.body.innerHTML = '<select></select>';
    const instance = multipleSelect('select', {
      data: ['Item 0', 'Item 1', 'Item 2'],
      single: true,
      filter: true,
      filterAcceptOnEnter: true,
    }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const search = drop.querySelector<HTMLInputElement>('.ms-search input')!;
    search.value = 'Item';
    search.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyI' }));
    const optionRows = drop.querySelectorAll<HTMLLIElement>('li[data-key]');
    optionRows[0].style.display = 'none';
    const options = drop.querySelectorAll<HTMLInputElement>('li[data-key] input');
    const thirdClosest = vi.spyOn(options[2], 'closest');

    try {
      search.dispatchEvent(new KeyboardEvent('keyup', { code: 'Enter' }));

      expect(thirdClosest).toHaveBeenCalledOnce();
      expect(instance.getSelects()).toEqual(['Item 1']);
    } finally {
      instance.destroy();
    }
  });

  it.each([
    { virtualScroll: false, count: 5, firstVisible: 'Item 0' },
    { virtualScroll: true, count: 300, firstVisible: 'Item 150' },
  ])('handles the end of infinite scrolling with virtualScroll=$virtualScroll', async ({ virtualScroll, count, firstVisible }) => {
    document.body.innerHTML = '<select></select>';
    const rowHeight = 20;
    const viewportHeight = 100;
    const scrollHeight = (count + 1) * rowHeight;
    vi.useFakeTimers();
    const rowHeightMock = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(rowHeight);
    mockScrollIntoView(HTMLLIElement.prototype);
    const instance = multipleSelect('select', {
      data: Array.from({ length: count }, (_, i) => `Item ${i}`),
      infiniteScroll: true,
      virtualScroll,
    }) as MultipleSelectInstance;
    try {
      const list = instance.getDropElement()!.querySelector('ul')!;
      Object.defineProperties(list, {
        clientHeight: { value: viewportHeight },
        scrollHeight: { value: scrollHeight },
      });
      await instance.open(null);
      vi.advanceTimersByTime(10);

      const bottom = scrollHeight - viewportHeight;
      list.scrollTop = bottom - 1;
      list.dispatchEvent(new Event('scroll'));
      expect(list.scrollTop).toBe(bottom - 1);
      const previousRow = list.querySelector('li[data-key]');

      list.scrollTop = bottom;
      list.dispatchEvent(new Event('scroll'));
      expect(list.querySelector('li.highlighted')?.textContent).toBe(firstVisible);
      if (virtualScroll) {
        expect(list.querySelector('li[data-key]')).not.toBe(previousRow);
      } else {
        expect(list.scrollTop).toBe(0);
        expect(list.querySelector('li[data-key]')).toBe(previousRow);
      }
    } finally {
      instance.destroy();
      rowHeightMock.mockRestore();
      vi.useRealTimers();
    }
  });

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

  it('retrieves grouped selections without filtered or mapped child arrays', () => {
    document.body.innerHTML = '<select multiple></select>';
    const instance = multipleSelect('select', {
      data: [
        {
          type: 'optgroup',
          label: 'Group',
          children: [
            { text: 'One', value: 'one', selected: true },
            { text: 'Two', value: 'two', selected: false },
            { text: 'Three', value: 'three', selected: true },
          ],
        },
      ] as any,
    }) as MultipleSelectInstance;
    const filter = vi.spyOn(Array.prototype, 'filter');
    const map = vi.spyOn(Array.prototype, 'map');

    try {
      const values = instance.getSelects();
      const valueFilterCalls = filter.mock.calls.length;
      const valueMapCalls = map.mock.calls.length;
      filter.mockClear();
      map.mockClear();
      const labels = instance.getSelects('text');
      const labelFilterCalls = filter.mock.calls.length;
      const labelMapCalls = map.mock.calls.length;

      expect(values).toEqual(['one', 'three']);
      expect(labels).toEqual(['[Group: One, Three]']);
      expect(valueFilterCalls + valueMapCalls + labelFilterCalls + labelMapCalls).toBe(0);
    } finally {
      filter.mockRestore();
      map.mockRestore();
      instance.destroy();
    }
  });

  it('collects callback labels and values in one selection pass', () => {
    document.body.innerHTML = '<select multiple></select>';
    let selectedReads = 0;
    const data = Array.from({ length: 1000 }, (_, index) => {
      const row = { text: `Item ${index}`, value: String(index) };
      Object.defineProperty(row, 'selected', {
        get: () => {
          selectedReads++;
          return index % 2 === 0;
        },
        set: () => {},
        configurable: true,
      });
      return row;
    });
    const onChange = vi.fn();
    const instance = multipleSelect('select', { data, onChange }) as MultipleSelectInstance;
    selectedReads = 0;
    try {
      (instance as any).handleOnChange('profile');
      const selection = onChange.mock.calls[0][0].selection;
      expect(selectedReads).toBe(data.length);
      expect(selection.labels).toHaveLength(500);
      expect(selection.values).toHaveLength(500);
      expect(selection.labels[0]).toBe('Item 0');
      expect(selection.values[499]).toBe('998');
    } finally {
      instance.destroy();
    }
  });

  it('collects summary values and labels together before native synchronization', () => {
    document.body.innerHTML = '<select multiple></select>';
    let selectedReads = 0;
    const data = Array.from({ length: 10 }, (_, index) => {
      const row = { text: `Item ${index}`, value: String(index) };
      Object.defineProperty(row, 'selected', {
        get: () => {
          selectedReads++;
          return index % 2 === 0;
        },
        set: () => {},
        configurable: true,
      });
      return row;
    });
    const instance = multipleSelect('select', { data, minimumCountSelected: 10 }) as MultipleSelectInstance;
    selectedReads = 0;

    try {
      (instance as any).update(true);
      expect(selectedReads).toBe(data.length * 2);
    } finally {
      instance.destroy();
    }
  });

  it('preserves grouped labels and value order in change callbacks', () => {
    document.body.innerHTML = '<select multiple></select>';
    const onChange = vi.fn();
    const instance = multipleSelect('select', {
      data: [
        { text: 'Before', value: 'before', selected: true },
        {
          type: 'optgroup',
          label: 'Group',
          children: [
            { text: 'One', value: 'one', selected: true },
            { text: 'Two', value: 'two', selected: true },
            { text: 'Unselected', value: 'unselected' },
          ],
        },
        { text: 'After', value: 'after', selected: true },
      ] as any,
      onChange,
    }) as MultipleSelectInstance;
    try {
      (instance as any).handleOnChange('grouped');
      expect(onChange).toHaveBeenCalledExactlyOnceWith({
        eventName: 'grouped',
        item: undefined,
        selection: {
          labels: ['Before', '[Group: One, Two]', 'After'],
          values: ['before', 'one', 'two', 'after'],
        },
      });
    } finally {
      instance.destroy();
    }
  });

  it('lists selected single-select group children individually in change callbacks', () => {
    document.body.innerHTML = '<select></select>';
    const onChange = vi.fn();
    const instance = multipleSelect('select', {
      data: [
        {
          type: 'optgroup',
          label: 'Group',
          children: [
            { text: 'One', value: 'one', selected: true },
            { text: 'Two', value: 'two' },
          ],
        },
      ] as any,
      onChange,
    }) as MultipleSelectInstance;
    try {
      (instance as any).handleOnChange('single-group');
      expect(onChange).toHaveBeenCalledExactlyOnceWith({
        eventName: 'single-group',
        item: undefined,
        selection: { labels: ['One'], values: ['one'] },
      });
    } finally {
      instance.destroy();
    }
  });

  it('skips the unused text selection scan with displayValues enabled', () => {
    document.body.innerHTML = '<select multiple></select>';
    let selectedReads = 0;
    const data = Array.from({ length: 10 }, (_, index) => {
      const row = { text: `Item ${index}`, value: String(index) };
      Object.defineProperty(row, 'selected', {
        get: () => {
          selectedReads++;
          return false;
        },
        set: () => {},
        configurable: true,
      });
      return row;
    });
    const instance = multipleSelect('select', { data, displayValues: true }) as MultipleSelectInstance;
    selectedReads = 0;
    try {
      (instance as any).update(true);
      expect(selectedReads).toBe(data.length * 2);
    } finally {
      instance.destroy();
    }
  });

  it('preserves getSelects overrides in update and change callbacks', () => {
    document.body.innerHTML = '<select multiple></select>';
    const onChange = vi.fn();
    const instance = multipleSelect('select', { data: ['item'], displayValues: true, onChange }) as MultipleSelectInstance;
    const calls: Array<'text' | 'value'> = [];
    instance.getSelects = ((type: 'text' | 'value' = 'value') => {
      calls.push(type);
      return type === 'text' ? ['override label'] : ['override value'];
    }) as typeof instance.getSelects;
    try {
      (instance as any).handleOnChange('override');
      expect(calls).toEqual(['text', 'value']);
      expect(onChange).toHaveBeenCalledExactlyOnceWith({
        eventName: 'override',
        item: undefined,
        selection: { labels: ['override label'], values: ['override value'] },
      });

      calls.length = 0;
      (instance as any).update(true);
      expect(calls).toEqual(['value', 'text', 'value']);

      calls.length = 0;
      instance.getOptions(false).displayValues = false;
      (instance as any).update(true);
      expect(calls).toEqual(['value', 'text', 'value']);
    } finally {
      instance.destroy();
    }
  });

  it('builds rows for an optgroup larger than the function argument limit', () => {
    document.body.innerHTML = '<select multiple></select>';
    const instance = multipleSelect('select', {
      data: [{ type: 'optgroup', label: 'Large', children: [{ text: 'Item', value: 'item' }] }],
    }) as MultipleSelectInstance;
    try {
      const group = (instance.getData() as any[])[0];
      const first = { text: 'First', value: 'first', visible: true };
      const middle = group.children[0];
      const last = { text: 'Last', value: 'last', visible: true };
      group.children = Array.from({ length: 150000 }, (_, index) => (index === 0 ? first : index === 149999 ? last : middle));
      const rows = (instance as any).getListRows();
      expect(rows).toHaveLength(150002);
      expect(rows[0].children[0].children[1].props.textContent).toBe('Large');
      const inputValue = (row: any) => row.children[0].children[0].children[0].props.value;
      expect(inputValue(rows[1])).toBe('first');
      expect(inputValue(rows[75000])).toBe('item');
      expect(inputValue(rows[150000])).toBe('last');
      expect(rows[150001].props.className).toBe('ms-no-results');
    } finally {
      instance.destroy();
    }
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

  it('ignores groups without eligible children when calculating Select All', () => {
    document.body.innerHTML = '<select multiple></select>';
    const onCheckAll = vi.fn();
    const instance = multipleSelect('select', {
      data: [
        { type: 'optgroup', label: 'Disabled', children: [{ text: 'Disabled', value: 'd', disabled: true }] },
        { type: 'optgroup', label: 'Empty', children: [] },
        { type: 'optgroup', label: 'Available', children: [{ text: 'Available', value: 'a' }] },
      ],
      onCheckAll,
    }) as MultipleSelectInstance;
    const selectAll = instance.getDropElement()!.querySelector<HTMLInputElement>('.ms-select-all input')!;
    try {
      instance.checkAll();
      expect(instance.getSelects()).toEqual(['a']);
      expect(selectAll.checked).toBe(true);
      expect(selectAll.getAttribute('aria-checked')).toBe('true');
      expect(selectAll.parentElement!.querySelector('.ms-icon')!.className).toBe('ms-icon ms-icon-check');
      expect(onCheckAll).toHaveBeenCalledOnce();
      instance.uncheckAll();
      expect(selectAll.checked).toBe(false);
      expect(selectAll.getAttribute('aria-checked')).toBe('false');
      instance.setData([{ type: 'optgroup', label: 'Disabled', children: [{ text: 'Disabled', value: 'd', disabled: true }] }]);
      instance.checkAll();
      expect(selectAll.checked).toBe(false);
      expect(selectAll.getAttribute('aria-checked')).toBe('false');
      expect(onCheckAll).toHaveBeenCalledOnce();
    } finally {
      instance.destroy();
    }
  });

  it('reuses normalized option labels across searches and picks up label edits', () => {
    document.body.innerHTML = '<select multiple></select>';
    const data = [
      { text: 'Café', value: 'a' },
      { text: 'Crème', value: 'b' },
    ];
    const instance = multipleSelect('select', { data, filter: true }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const search = drop.querySelector<HTMLInputElement>('.ms-search input')!;
    const normalize = vi.spyOn(String.prototype, 'normalize');
    const filter = (query: string) => {
      search.value = query;
      search.dispatchEvent(new KeyboardEvent('keyup'));
      return drop.querySelector('.ms-list li[data-key] label span')?.textContent;
    };
    try {
      expect(filter('caf')).toBe('Café');
      normalize.mockClear();
      expect(filter('cre')).toBe('Crème');
      expect(normalize).toHaveBeenCalledOnce();

      data[0].text = 'Crêpe';
      expect(filter('crep')).toBe('Crêpe');
      expect(filter('caf')).toBeUndefined();
    } finally {
      normalize.mockRestore();
      instance.destroy();
    }
  });

  it('filters by an optgroup label, skips whitespace and shows localized empty results', () => {
    document.body.innerHTML = '<select multiple><optgroup label="Cafés">\n<option>Latte</option>\n</optgroup></select>';
    const instance = multipleSelect('select', {
      filter: true,
      filterGroup: true,
      locale: 'de-DE',
      locales,
    }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const search = drop.querySelector<HTMLInputElement>('.ms-search input')!;
    search.value = 'cafes';
    search.dispatchEvent(new KeyboardEvent('keyup'));
    expect(drop.querySelector('li[data-key="option_0_1"]')?.textContent).toBe('Latte');
    search.value = 'missing';
    search.dispatchEvent(new KeyboardEvent('keyup'));
    expect(drop.querySelector('li[data-key]')).toBeNull();
    const noResults = drop.querySelector<HTMLElement>('.ms-no-results');
    expect(noResults?.textContent).toBe('Keine Ergebnisse');
    expect(noResults?.style.display).toBe('block');
    instance.destroy();
  });

  it('runs a custom parser for each label and query on every search', () => {
    document.body.innerHTML = '<select multiple></select>';
    const parser = vi.fn((text: string) => text);
    const instance = multipleSelect('select', { data: ['Alpha', 'Beta'], filter: true, diacriticParser: parser }) as MultipleSelectInstance;
    const search = instance.getDropElement()!.querySelector<HTMLInputElement>('.ms-search input')!;
    search.value = 'AL';
    search.dispatchEvent(new KeyboardEvent('keyup'));
    search.value = 'BE';
    search.dispatchEvent(new KeyboardEvent('keyup'));
    expect(parser.mock.calls.flat()).toEqual(['alpha', 'al', 'beta', 'al', 'alpha', 'be', 'beta', 'be']);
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

  it.each([
    { selector: '.ms-search input', name: 'filter input' },
    { selector: '.ms-select-all input', name: 'Select All input' },
    { selector: '.ms-ok-button', name: 'OK button' },
  ])('preserves focus on the rebuilt $name', ({ selector }) => {
    document.body.innerHTML = '<select multiple></select>';
    const instance = multipleSelect('select', {
      data: ['Initial'],
      filter: true,
      selectAll: true,
      showOkButton: true,
    }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const original = drop.querySelector<HTMLElement>(selector)!;

    try {
      if (selector === '.ms-search input') {
        const search = original as HTMLInputElement;
        search.value = 'replacement';
        search.dispatchEvent(new KeyboardEvent('keyup'));
      }
      original.focus();
      expect(document.activeElement).toBe(original);

      instance.setData(['Replacement'], true);

      const rebuilt = drop.querySelector<HTMLElement>(selector)!;
      expect(rebuilt).not.toBe(original);
      expect(document.activeElement).toBe(rebuilt);
      if (selector === '.ms-search input') {
        expect((rebuilt as HTMLInputElement).value).toBe('replacement');
        expect(drop.querySelector('li[data-key]')?.textContent).toContain('Replacement');
      }
    } finally {
      instance.destroy();
    }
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
    mockScrollIntoView(Element.prototype);
    const instance = multipleSelect('select', { navigationHighlight: false }) as MultipleSelectInstance;
    await instance.open(null);
    expect(instance.getDropElement()!.style.display).toBe('block');
    instance.close();
    expect(instance.getDropElement()!.style.display).toBe('none');
    instance.destroy();
    expect(document.querySelector('.ms-parent')).toBeNull();
  });

  it('uses locale callbacks and configured text for each displayed message', () => {
    document.body.innerHTML = '<select></select>';
    const locale = {
      formatAllSelected: vi.fn(() => 'all callback'),
      formatCountSelected: vi.fn((selected: number, total: number) => `${selected} of ${total}`),
      formatNoMatchesFound: vi.fn(() => 'empty callback'),
      formatLazyLoading: vi.fn(() => 'loading callback'),
      formatLazyFailed: vi.fn(() => 'failed callback'),
      formatOkButton: vi.fn(() => 'ok callback'),
      formatSelectAll: vi.fn(() => 'select all callback'),
    };
    const instance = multipleSelect('select', { locale }) as MultipleSelectInstance;
    expect(instance.formatAllSelected()).toBe('all callback');
    expect(instance.formatCountSelected(2, 5)).toBe('2 of 5');
    expect(instance.formatNoMatchesFound()).toBe('empty callback');
    expect(instance.formatLazyLoading()).toBe('loading callback');
    expect(instance.formatLazyFailed()).toBe('failed callback');
    expect(instance.formatOkButton()).toBe('ok callback');
    expect(instance.formatSelectAll()).toBe('select all callback');
    expect(locale.formatCountSelected).toHaveBeenCalledExactlyOnceWith(2, 5);
    instance.destroy();

    document.body.innerHTML = '<select></select>';
    const overrides = multipleSelect('select', {
      allSelectedText: 'all override',
      countSelectedText: 'selected # / %',
      noMatchesFoundText: 'empty override',
      lazyLoadingText: 'loading override',
      lazyFailedText: 'failed override',
      okButtonText: 'ok override',
      selectAllText: 'select all override',
    }) as MultipleSelectInstance;
    expect(overrides.formatAllSelected()).toBe('all override');
    expect(overrides.formatCountSelected(2, 5)).toBe('selected 2 / 5');
    expect(overrides.formatNoMatchesFound()).toBe('empty override');
    expect(overrides.formatLazyLoading()).toBe('loading override');
    expect(overrides.formatLazyFailed()).toBe('failed override');
    expect(overrides.formatOkButton()).toBe('ok override');
    expect(overrides.formatSelectAll()).toBe('select all override');
    overrides.destroy();
  });

  it('loads lazy data and removes the loading indicator', async () => {
    document.body.innerHTML = '<select></select>';
    let resolveData: ((data: CollectionData) => void) | undefined;
    const instance = multipleSelect('select', {
      lazyData: resolve => {
        resolveData = resolve;
      },
    }) as MultipleSelectInstance;
    try {
      await instance.open(null);
      expect(instance.getDropElement()?.querySelector('.ms-loading')).not.toBeNull();
      resolveData!([{ text: 'Loaded', value: 'loaded' }]);
      expect(instance.getDropElement()?.querySelector('.ms-loading')).toBeNull();
      expect(instance.getDropElement()?.querySelector('li[data-key]')?.textContent).toContain('Loaded');
      expect(instance.getDataLength()).toBe(1);
    } finally {
      instance.destroy();
    }
  });

  it('restores controls and their listeners after refreshing loaded lazy data', async () => {
    document.body.innerHTML = '<select multiple></select>';
    mockScrollIntoView(HTMLElement.prototype);
    const lazyData = vi.fn((resolve: (data: CollectionData) => void) => resolve(['Alpha', 'Beta']));
    const instance = multipleSelect('select', { lazyData, filter: true, selectAll: true, showOkButton: true }) as MultipleSelectInstance;
    try {
      await instance.open(null);
      instance.close();
      instance.refresh();
      await instance.open(null);
      const drop = instance.getDropElement()!;
      expect(lazyData).toHaveBeenCalledOnce();
      expect(drop.querySelectorAll('.ms-search')).toHaveLength(1);
      expect(drop.querySelectorAll('.ms-select-all')).toHaveLength(1);
      expect(drop.querySelectorAll('.ms-ok-button')).toHaveLength(1);
      expect(drop.querySelectorAll('li[data-key]')).toHaveLength(2);
      const search = drop.querySelector<HTMLInputElement>('.ms-search input')!;
      search.value = 'Alpha';
      search.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyA', bubbles: true }));
      expect(drop.querySelectorAll('li[data-key]')).toHaveLength(1);
      drop.querySelector<HTMLInputElement>('.ms-select-all input')!.click();
      expect(instance.getSelects()).toEqual(['Alpha']);
      drop.querySelector<HTMLButtonElement>('.ms-ok-button')!.click();
      expect(drop.style.display).toBe('none');
    } finally {
      instance.destroy();
    }
  });

  it('replaces lazy-load errors and displays the default error message', async () => {
    document.body.innerHTML = '<select></select>';
    let rejectData: ((error?: string) => void) | undefined;
    const instance = multipleSelect('select', {
      lazyData: (_resolve, reject) => {
        rejectData = reject;
      },
    }) as MultipleSelectInstance;
    try {
      await instance.open(null);
      rejectData!();
      expect(instance.getDropElement()?.querySelector('.ms-lazy-failed span')?.textContent).toBe('Failed to load data');
      rejectData!('Custom load error');
      expect(instance.getDropElement()?.querySelectorAll('.ms-lazy-failed')).toHaveLength(1);
      expect(instance.getDropElement()?.querySelector('.ms-lazy-failed span')?.textContent).toBe('Custom load error');
    } finally {
      instance.destroy();
    }
  });

  it('loads lazy data synchronously without leaving the loading state', async () => {
    document.body.innerHTML = '<select></select>';
    mockScrollIntoView(HTMLElement.prototype);
    const instance = multipleSelect('select', {
      lazyData: resolve => resolve([{ text: 'Loaded synchronously', value: 'loaded' }]),
    }) as MultipleSelectInstance;
    try {
      await instance.open(null);
      const drop = instance.getDropElement()!;
      expect(drop.querySelector('.ms-loading')).toBeNull();
      expect(drop.querySelector('.ms-lazy-failed')).toBeNull();
      expect(drop.querySelector('li[data-key]')?.textContent).toContain('Loaded synchronously');
      expect(instance.getDataLength()).toBe(1);
    } finally {
      instance.destroy();
    }
  });

  it('keeps a synchronous lazy-load rejection visible instead of replacing it with loading', async () => {
    document.body.innerHTML = '<select></select>';
    const instance = multipleSelect('select', {
      lazyData: (_resolve, reject) => reject('Synchronous failure'),
    }) as MultipleSelectInstance;
    try {
      await instance.open(null);
      const drop = instance.getDropElement()!;
      expect(drop.querySelector('.ms-loading')).toBeNull();
      expect(drop.querySelector('.ms-lazy-failed span')?.textContent).toBe('Synchronous failure');
      expect(drop.querySelector<HTMLElement>('.ms-no-results')?.style.display).not.toBe('block');
    } finally {
      instance.destroy();
    }
  });

  it('ignores lazy callbacks after data is replaced and removes the old loading state', async () => {
    document.body.innerHTML = '<select></select>';
    let resolveData: ((data: CollectionData) => void) | undefined;
    let rejectData: ((error?: string) => void) | undefined;
    const instance = multipleSelect('select', {
      lazyData: (resolve, reject) => {
        resolveData = resolve;
        rejectData = reject;
      },
    }) as MultipleSelectInstance;
    try {
      await instance.open(null);
      instance.setData([{ text: 'Manual data', value: 'manual', selected: true }]);
      resolveData!([{ text: 'Stale data', value: 'stale', selected: true }]);
      rejectData!('Stale failure');

      const drop = instance.getDropElement()!;
      expect(instance.getSelects()).toEqual(['manual']);
      expect(drop.querySelector('li[data-key]')?.textContent).toContain('Manual data');
      expect(drop.querySelector('.ms-loading')).toBeNull();
      expect(drop.querySelector('.ms-lazy-failed')).toBeNull();
    } finally {
      instance.destroy();
    }
  });

  it('ignores a lazy result after destruction and remount on the same native select', async () => {
    const select = document.createElement('select');
    select.multiple = true;
    document.body.append(select);
    let resolveStaleData: ((data: CollectionData) => void) | undefined;
    const oldInstance = multipleSelect(select, {
      lazyData: resolve => {
        resolveStaleData = resolve;
      },
    }) as MultipleSelectInstance;
    await oldInstance.open(null);
    oldInstance.destroy();

    select.innerHTML = '<option selected value="live">Live data</option>';
    const change = vi.fn();
    select.addEventListener('change', change);
    const currentInstance = multipleSelect(select) as MultipleSelectInstance;
    try {
      expect(() => resolveStaleData!([{ text: 'Stale data', value: 'stale', selected: true }])).not.toThrow();
      expect(select.options).toHaveLength(1);
      expect(select.options[0].value).toBe('live');
      expect(currentInstance.getSelects()).toEqual(['live']);
      expect(currentInstance.getDropElement()?.querySelector('li[data-key]')?.textContent).toContain('Live data');
      expect(change).not.toHaveBeenCalled();
    } finally {
      currentInstance.destroy();
    }
  });

  it('ignores an earlier lazy rejection when a newer request is pending', async () => {
    document.body.innerHTML = '<select></select>';
    const requests: Array<{
      resolve: (data: CollectionData) => void;
      reject: (error?: string) => void;
    }> = [];
    const instance = multipleSelect('select', {
      lazyData: (resolve, reject) => requests.push({ resolve, reject }),
    }) as MultipleSelectInstance;
    try {
      await instance.open(null);
      instance.close('toggle.close');
      await instance.open(null);
      const drop = instance.getDropElement()!;
      expect(requests).toHaveLength(2);

      requests[0].reject('Stale failure');
      expect(drop.querySelector('.ms-loading')).not.toBeNull();
      expect(drop.querySelector('.ms-lazy-failed')).toBeNull();

      requests[1].resolve([{ text: 'Current data', value: 'current' }]);
      expect(drop.querySelector('.ms-loading')).toBeNull();
      expect(drop.querySelector('.ms-lazy-failed')).toBeNull();
      expect(drop.querySelector('li[data-key]')?.textContent).toContain('Current data');
      expect(instance.getDataLength()).toBe(1);
    } finally {
      instance.destroy();
    }
  });

  it('does not select an option when onBeforeClick cancels it', () => {
    document.body.innerHTML = '<select multiple><option value="a">Alpha</option></select>';
    const onBeforeClick = vi.fn(() => false);
    const onClick = vi.fn();
    const onChange = vi.fn();
    const change = vi.fn();
    const select = document.querySelector('select')!;
    select.addEventListener('change', change);
    const instance = multipleSelect('select', { onBeforeClick, onClick, onChange }) as MultipleSelectInstance;
    try {
      const input = instance.getDropElement()!.querySelector<HTMLInputElement>('input[data-key="option_0"]')!;
      input.click();
      expect(instance.getSelects()).toEqual([]);
      expect(input.checked).toBe(false);
      expect(input.closest('li')?.ariaSelected).toBe('false');
      expect(input.closest('li')?.querySelector('.ms-icon')?.className).toBe('ms-icon ms-icon-uncheck');
      expect(onBeforeClick).toHaveBeenCalledOnce();
      expect(onClick).not.toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
      expect(change).not.toHaveBeenCalled();
    } finally {
      instance.destroy();
    }
  });

  it('restores the prior radio selection when onBeforeClick cancels a new choice', () => {
    document.body.innerHTML = '<select><option selected value="a">Alpha</option><option value="b">Beta</option></select>';
    const onBeforeClick = vi.fn(() => false);
    const onClick = vi.fn();
    const onChange = vi.fn();
    const select = document.querySelector('select')!;
    const change = vi.fn();
    select.addEventListener('change', change);
    const instance = multipleSelect('select', { singleRadio: true, onBeforeClick, onClick, onChange }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const alpha = drop.querySelector<HTMLInputElement>('input[data-key="option_0"]')!;
    const beta = drop.querySelector<HTMLInputElement>('input[data-key="option_1"]')!;

    try {
      beta.click();
      expect(instance.getSelects()).toEqual(['a']);
      expect(alpha.checked).toBe(true);
      expect(beta.checked).toBe(false);
      expect(alpha.closest('li')?.ariaSelected).toBe('true');
      expect(beta.closest('li')?.ariaSelected).toBe('false');
      expect(alpha.closest('li')?.querySelector('.ms-icon')?.className).toBe('ms-icon ms-icon-radio');
      expect(beta.closest('li')?.querySelector('.ms-icon')?.className).toBe('ms-icon ms-icon-uncheck');
      expect(onBeforeClick).toHaveBeenCalledOnce();
      expect(onClick).not.toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
      expect(change).not.toHaveBeenCalled();
    } finally {
      instance.destroy();
    }
  });

  it('opens and closes on hover when configured', () => {
    document.body.innerHTML = '<select></select>';
    const instance = multipleSelect('select', { openOnHover: true }) as MultipleSelectInstance;
    const open = vi.spyOn(instance, 'open').mockResolvedValue();
    const close = vi.spyOn(instance, 'close');
    try {
      instance.getParentElement().dispatchEvent(new MouseEvent('mouseover'));
      instance.getParentElement().dispatchEvent(new MouseEvent('mouseout'));
      expect(open).toHaveBeenCalledExactlyOnceWith(null);
      expect(close).toHaveBeenCalledExactlyOnceWith('hover.mouseout');
    } finally {
      open.mockRestore();
      close.mockRestore();
      instance.destroy();
    }
  });

  it('creates instances from a node list and clears the element reference on hard destroy', () => {
    document.body.innerHTML = '<select><option>A</option></select><select><option>B</option></select>';
    const selects = document.querySelectorAll('select');
    const instances = multipleSelect(selects) as MultipleSelectInstance[];
    const firstSelect = selects[0] as HTMLSelectElement & { _multipleSelect?: MultipleSelectInstance };
    const firstInstance = instances[0];
    expect(instances).toHaveLength(2);
    expect(firstSelect._multipleSelect).toBe(firstInstance);

    firstInstance.destroy();
    expect(firstSelect._multipleSelect).toBeUndefined();
    expect(instances[0]).toBeNull();
    instances[1].destroy();
  });

  it('replaces an existing instance and reports invalid nodes without aborting the factory', () => {
    document.body.innerHTML = '<select><option>A</option></select>';
    const select = document.querySelector('select')!;
    const first = multipleSelect(select) as MultipleSelectInstance;
    const second = multipleSelect(select) as MultipleSelectInstance;
    expect(second).not.toBe(first);
    expect(document.querySelectorAll('.ms-parent')).toHaveLength(1);
    second.destroy();

    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(multipleSelect(document.createTextNode('invalid'))).toEqual([]);
      expect(consoleError).toHaveBeenCalledOnce();
    } finally {
      consoleError.mockRestore();
    }
  });
});
