// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MultipleSelectInstance } from '../MultipleSelectInstance.js';
import type { OptGroupRowData, OptionRowData } from '../models/interfaces.js';
import { multipleSelect } from '../multiple-select.js';

const originalScrollIntoView = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView');

beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, writable: true, value: vi.fn() });
});

afterEach(() => {
  document.body.replaceChildren();
  if (originalScrollIntoView) {
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', originalScrollIntoView);
  } else {
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
  }
});

describe('component setup and lifecycle coverage', () => {
  it('applies source attributes, configured classes, labels, widths, and disabled state', () => {
    document.body.innerHTML =
      '<select id="choices" name="source-name" class="source-class" title="Source title" placeholder="Choose" data-test="markup-test" disabled multiple><option>A</option></select>';
    const select = document.querySelector('select')!;
    const instance = multipleSelect('select', {
      classes: 'extra-class',
      classPrefix: 'theme',
      size: 'small',
      darkMode: true,
      labelId: 'choice-label',
      tabIndex: 4,
      showClear: true,
      minWidth: 100,
      maxWidth: 200,
      width: '180px',
      dropWidth: 220,
      dataTest: 'option-test',
    }) as MultipleSelectInstance;
    const parent = instance.getParentElement();
    const drop = instance.getDropElement()!;
    const choice = parent.querySelector<HTMLButtonElement>('.ms-choice')!;
    expect(select.style.display).toBe('none');
    expect(select.classList.contains('extra-class')).toBe(true);
    expect(select.classList.contains('theme-small')).toBe(true);
    expect(parent.classList.contains('ms-dark-mode')).toBe(true);
    expect(drop.classList.contains('ms-dark-mode')).toBe(true);
    expect(parent.title).toBe('Source title');
    expect(parent.dataset.test).toBe('markup-test');
    expect(drop.dataset.test).toBe('markup-test');
    expect(drop.dataset.name).toBe('source-name');
    expect(drop.style.minWidth).toBe('100px');
    expect(drop.style.maxWidth).toBe('200px');
    expect(drop.style.width).toBe('220px');
    expect(choice.textContent).toContain('Choose');
    expect(choice.id).toBe('choice-label');
    expect(choice.getAttribute('aria-labelledby')).toBe('choice-label');
    expect(choice.tabIndex).toBe(4);
    expect(choice.disabled).toBe(true);
    expect(parent.querySelector('.ms-icon-close')?.getAttribute('style')).toContain('display: none');
    instance.destroy();

    document.body.innerHTML = '<label><input type="checkbox"><select><option>A</option></select></label>';
    const nestedLabelInstance = multipleSelect('select') as MultipleSelectInstance;
    expect(nestedLabelInstance.getParentElement().querySelector('.ms-choice')).not.toBeNull();
    nestedLabelInstance.destroy();
  });

  it('restores the original select style and sibling position on destroy', () => {
    document.body.innerHTML =
      '<div id="before-select"></div><select style="display: inline-block; width: 120px;"><option>Option</option></select><div id="after-select"></div>';
    const select = document.querySelector('select')!;
    const originalStyle = select.getAttribute('style');
    const before = document.querySelector('#before-select');
    const after = document.querySelector('#after-select');
    const instance = multipleSelect(select) as MultipleSelectInstance;

    expect(select.style.display).toBe('none');
    instance.destroy();

    expect(select.getAttribute('style')).toBe(originalStyle);
    expect(Array.from(document.body.children)).toEqual([before, select, after]);
  });

  it('normalizes object data, prefilters and sorts rows, and enables filtering by length', () => {
    document.body.innerHTML = '<select></select>';
    const instance = multipleSelect('select', {
      data: { c: 'Charlie', b: 'Bravo', a: 'Alpha' },
      preFilter: row => row.value !== 'b',
      preSort: (first, second) => ('text' in first ? first.text : first.label).localeCompare('text' in second ? second.text : second.label),
      filterByDataLength: 1,
    }) as MultipleSelectInstance;
    expect([...instance.getDropElement()!.querySelectorAll('li[data-key]')].map(row => row.textContent)).toEqual(['Alpha', 'Charlie']);
    expect(instance.getDropElement()!.querySelector('.ms-search')).not.toBeNull();
    expect(instance.getDataLength()).toBe(2);
    instance.destroy();

    document.body.innerHTML = '<select></select>';
    const shortList = multipleSelect('select', { data: ['A', 'B'], filterByDataLength: 5 }) as MultipleSelectInstance;
    expect(shortList.getDropElement()!.querySelector('.ms-search')).toBeNull();
    shortList.destroy();

    document.body.innerHTML = '<select multiple><optgroup label="Group"><option>A</option><option>B</option></optgroup></select>';
    const grouped = multipleSelect('select', { filterByDataLength: 1 }) as MultipleSelectInstance;
    expect(grouped.getDropElement()!.querySelector('.ms-search')).not.toBeNull();
    grouped.destroy();
  });

  it('retains option and optgroup metadata from native select markup', () => {
    document.body.innerHTML =
      '<select><option value="original" class="option-class" title="Option title" data-value="mapped" data-source="native" data-divider="rule">Alpha</option><optgroup label="Group" data-source="group" disabled><option value="child">Child</option></optgroup></select>';
    const instance = multipleSelect('select') as MultipleSelectInstance;
    const data = instance.getData() as any[];
    expect(data[0]).toMatchObject({
      text: 'Alpha',
      value: 'original',
      _value: 'mapped',
      classes: 'option-class',
      title: 'Option title',
      divider: 'rule',
      _data: { value: 'mapped', source: 'native', divider: 'rule' },
    });
    expect(data[1]).toMatchObject({
      type: 'optgroup',
      label: 'Group',
      _data: { source: 'group' },
      children: [{ text: 'Child', value: 'child', disabled: true }],
    });
    instance.destroy();
  });

  it('renders single-select groups, custom styles, and dividers', () => {
    document.body.innerHTML = '<select></select>';
    const cssStyler = vi.fn(
      (row: OptGroupRowData | OptionRowData) => ({ color: row.type === 'optgroup' ? 'red' : 'blue' }) as CSSStyleDeclaration,
    );
    const instance = multipleSelect('select', {
      data: [
        { type: 'optgroup', label: 'Group', children: [{ text: 'Child', value: 'child' }] },
        { text: 'Divider', value: 'divider', divider: 'separator' },
      ],
      single: true,
      singleRadio: true,
      hideOptgroupCheckboxes: true,
      cssStyler,
    }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    expect(drop.querySelector('[data-key="group_0"] span[data-name]')).not.toBeNull();
    expect(drop.querySelector('[data-key="group_0"]')?.classList.contains('hide-radio')).toBe(true);
    expect(drop.querySelector('[data-key="group_0"]')?.getAttribute('style')).toContain('color: red');
    expect(drop.querySelector('[data-key="option_0_0"]')?.getAttribute('style')).toContain('color: blue');
    expect(drop.querySelector('.option-divider')).not.toBeNull();
    expect(cssStyler).toHaveBeenCalledTimes(2);
    instance.destroy();
  });

  it('rebuilds hidden virtual lists and refreshes their virtual rows after selection', () => {
    document.body.innerHTML = '<select multiple></select>';
    const instance = multipleSelect('select', {
      data: ['Initial'],
      virtualScroll: true,
    }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    drop.style.display = 'none';
    const data = Array.from({ length: 250 }, (_, index) => ({ text: `Item ${index}`, value: `${index}` }));
    instance.setData(data, true);
    expect(drop.style.display).toBe('none');
    expect(drop.style.left).toBe('0px');
    instance.check('0');
    expect(instance.getSelects()).toEqual(['0']);
    instance.destroy();
  });

  it('uses measured select width when getComputedStyle is unavailable', () => {
    document.body.innerHTML = '<select><option>A</option></select>';
    const select = document.querySelector('select')!;
    Object.defineProperty(select, 'offsetWidth', { value: 60 });
    const descriptor = Object.getOwnPropertyDescriptor(window, 'getComputedStyle');
    Object.defineProperty(window, 'getComputedStyle', { configurable: true, value: undefined });
    try {
      const instance = multipleSelect('select') as MultipleSelectInstance;
      expect(instance.getParentElement().style.width).toBe('80px');
      instance.destroy();
    } finally {
      if (descriptor) {
        Object.defineProperty(window, 'getComputedStyle', descriptor);
      }
    }
  });

  it('reports an unknown locale through the factory error callback', () => {
    document.body.innerHTML = '<select></select>';
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(multipleSelect('select', { locale: 'xx-XX' as never })).toEqual([]);
      expect(consoleError).toHaveBeenCalledOnce();
      expect(consoleError.mock.calls[0][0]).toMatchObject({ message: expect.stringContaining('invalid locales') });
    } finally {
      consoleError.mockRestore();
    }
  });

  it('uses selected values, labels, titles, ellipsis, and count summaries', () => {
    document.body.innerHTML = '<select multiple></select>';
    const instance = multipleSelect('select', {
      data: ['A', 'B', 'C', 'D'],
      minimumCountSelected: 2,
      displayTitle: true,
      showClear: true,
    }) as MultipleSelectInstance;
    const summary = instance.getParentElement().querySelector<HTMLSpanElement>('.ms-choice span')!;
    const clear = instance.getParentElement().querySelector<HTMLElement>('.ms-icon-close')!;
    expect(clear.style.display).toBe('none');
    instance.setSelects(['A', 'B', 'C']);
    expect(summary.textContent).toBe('3 of 4 selected');
    expect(summary.title).toBe('A, B, C');
    expect(clear.style.display).toBe('block');
    instance.setSelects(['A', 'B', 'C', 'D']);
    expect(summary.textContent).toBe('All selected');
    instance.destroy();

    document.body.innerHTML = '<select multiple></select>';
    const ellipsis = multipleSelect('select', {
      data: ['A', 'B', 'C', 'D'],
      minimumCountSelected: 2,
      ellipsis: true,
    }) as MultipleSelectInstance;
    ellipsis.setSelects(['A', 'B', 'C']);
    expect(ellipsis.getParentElement().querySelector('.ms-choice span')?.textContent).toBe('A, B...');
    ellipsis.destroy();

    document.body.innerHTML = '<select multiple><option value="a">Alpha</option></select>';
    const values = multipleSelect('select', { displayValues: true }) as MultipleSelectInstance;
    values.setSelects(['a']);
    expect(values.getParentElement().querySelector('.ms-choice span')?.textContent).toBe('a');
    values.destroy();

    document.body.innerHTML = '<select multiple><option value="a">Alpha</option></select>';
    const optionLabels = multipleSelect('select', { useSelectOptionLabel: true, displayTitle: true }) as MultipleSelectInstance;
    optionLabels.setSelects(['a']);
    expect(optionLabels.getParentElement().querySelector('.ms-choice span')?.textContent).toBe('a');
    expect(optionLabels.getParentElement().querySelector('.ms-choice span')?.getAttribute('title')).toBe('a');
    optionLabels.destroy();
  });

  it('handles numeric selection lookup, ignored unknown values, and single-select inversion', () => {
    document.body.innerHTML = '<select multiple><option value="1">One</option><option value="2">Two</option></select>';
    const instance = multipleSelect('select') as MultipleSelectInstance;
    instance.setSelects([1]);
    expect(instance.getSelects()).toEqual(['1']);
    instance.check('missing');
    instance.uncheck('missing');
    expect(instance.getSelects()).toEqual(['1']);
    instance.destroy();

    document.body.innerHTML = '<select><option selected value="a">A</option></select>';
    const single = multipleSelect('select') as MultipleSelectInstance;
    single.checkInvert();
    expect(single.getSelects()).toEqual(['a']);
    single.destroy();

    document.body.innerHTML = '<select multiple></select>';
    const numericText = multipleSelect('select', { data: [7] }) as MultipleSelectInstance;
    numericText.setSelects(['7'], 'text');
    expect(numericText.getSelects()).toEqual([7]);
    (numericText as any).applyAsTextOrHtmlWhenEnabled(null, 'standalone');
    numericText.destroy();
  });

  it('uses the summary text when a custom count formatter returns an empty string', () => {
    document.body.innerHTML = '<select multiple></select>';
    const instance = multipleSelect('select', {
      data: ['A', 'B'],
      minimumCountSelected: 0,
      locale: {
        formatAllSelected: () => 'all',
        formatCountSelected: () => '',
        formatNoMatchesFound: () => 'none',
        formatLazyLoading: () => 'loading',
        formatLazyFailed: () => 'failed',
        formatOkButton: () => 'ok',
        formatSelectAll: () => 'select all',
      },
    }) as MultipleSelectInstance;
    instance.setSelects(['A']);
    expect(instance.getParentElement().querySelector('.ms-choice span')?.textContent).toBe('A');
    instance.destroy();
  });

  it('fires focus callbacks and refreshes its view while retaining selected data', () => {
    document.body.innerHTML = '<select multiple><option value="A">A</option><option value="B">B</option></select>';
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    const instance = multipleSelect('select', { onFocus, onBlur }) as MultipleSelectInstance;
    instance.setSelects(['B']);
    instance.focus();
    instance.blur();
    expect(onFocus).toHaveBeenCalledTimes(2);
    expect(onBlur).toHaveBeenCalledTimes(2);
    const previousParent = instance.getParentElement();
    instance.refresh();
    expect(instance.getParentElement()).not.toBe(previousParent);
    expect(instance.getSelects()).toEqual(['B']);
    instance.refreshOptions({ placeholder: instance.getOptions().placeholder });
    instance.destroy();
  });

  it('moves a dropdown into its configured container and honors close vetoes', async () => {
    document.body.innerHTML = '<div id="modal"></div><select><option>A</option></select>';
    const beforeClose = vi.fn().mockReturnValueOnce(false).mockReturnValue(true);
    const onClose = vi.fn();
    const instance = multipleSelect('select', { container: '#modal', onBeforeClose: beforeClose, onClose }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const parent = instance.getParentElement();
    drop.querySelector<HTMLElement>('li[data-key]')!.scrollIntoView = vi.fn();
    await instance.open(null);
    expect(drop.parentElement).toBe(document.querySelector('#modal'));
    instance.close('custom');
    expect(drop.style.display).toBe('block');
    expect(onClose).not.toHaveBeenCalled();
    instance.close('custom');
    expect(drop.parentElement).toBe(parent);
    expect(drop.style.top).toBe('auto');
    expect(drop.style.left).toBe('auto');
    expect(onClose).toHaveBeenCalledExactlyOnceWith('custom');
    instance.destroy();
  });

  it('adjusts dropdown height, position, multiple widths, and scrollbar measurement', () => {
    document.body.innerHTML = '<div id="container"></div><select multiple></select>';
    const container = document.querySelector<HTMLDivElement>('#container')!;
    const instance = multipleSelect('select', {
      container,
      data: ['A'],
      filter: true,
      showOkButton: true,
      multiple: true,
      multipleWidth: 120,
      maxHeight: 250,
      maxHeightUnit: 'row',
      minHeight: 30,
      autoAdjustDropHeight: true,
      autoAdjustDropPosition: true,
    }) as MultipleSelectInstance;
    const parent = instance.getParentElement();
    const drop = instance.getDropElement()!;
    const list = drop.querySelector('ul')!;
    const row = drop.querySelector<HTMLLIElement>('ul>li')!;
    Object.defineProperty(row, 'offsetHeight', { value: 20 });
    const parentRect = vi.spyOn(parent, 'getBoundingClientRect').mockReturnValue(new DOMRect(900, 600, 100, 30));
    const dropRect = vi.spyOn(drop, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 600, 300, 50));

    (instance as any).adjustDropSizeAndPosition();
    expect(container.contains(drop)).toBe(true);
    expect(list.style.minHeight).toBe('30px');
    expect(list.style.maxHeight).toBe('153px');
    expect(drop.style.top).toBe('600px');
    expect(drop.style.left).toBe('700px');
    expect(drop.querySelector<HTMLElement>('.multiple')?.style.width).toBe('120px');

    const options = instance.getOptions(false);
    options.maxHeight = 5;
    expect((instance as any).adjustDropHeight('bottom')).toBe(false);
    expect((instance as any).adjustDropHeight('top')).toBe(false);
    expect(drop.style.top).toBe('600px');

    dropRect.mockReturnValue(new DOMRect(0, 0, 300, 100));
    expect((instance as any).adjustDropPosition(false)).toBe('bottom');
    expect(drop.style.left).toBe('700px');

    parentRect.mockReturnValue(new DOMRect(900, 700, 100, 30));
    dropRect.mockReturnValue(new DOMRect(0, 700, 300, 100));
    expect((instance as any).adjustDropPosition(false)).toBe('top');
    expect(drop.style.top).toBe('600px');

    parentRect.mockReturnValue(new DOMRect(20, 50, 100, 30));
    drop.style.top = '';
    expect((instance as any).adjustDropPosition(false)).toBe('bottom');
    expect(drop.style.top).toBe('');
    expect((instance as any).adjustDropPosition(true)).toBe('top');
    expect(drop.style.top).toBe('0px');

    const childCount = document.body.childElementCount;
    expect(instance.getScrollbarWidth()).toBe(0);
    expect(document.body.childElementCount).toBe(childCount);
    instance.destroy();

    document.body.innerHTML = '<select><option>A</option></select>';
    const standalone = multipleSelect('select') as MultipleSelectInstance;
    const standaloneParent = standalone.getParentElement();
    const standaloneDrop = standalone.getDropElement()!;
    vi.spyOn(standaloneParent, 'getBoundingClientRect').mockReturnValue(new DOMRect(900, 700, 100, 30));
    vi.spyOn(standaloneDrop, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 700, 300, 100));
    expect((standalone as any).adjustDropPosition(false)).toBe('top');
    expect(standaloneDrop.classList.contains('top')).toBe(true);
    expect(standaloneDrop.classList.contains('bottom')).toBe(false);
    standalone.destroy();
  });

  it('resolves canceled delayed opens and skips opening a disabled control', async () => {
    document.body.innerHTML = '<select><option>A</option></select>';
    vi.useFakeTimers();
    const onBeforeOpen = vi.fn();
    const instance = multipleSelect('select', { onBeforeOpen }) as MultipleSelectInstance;
    instance.getDropElement()!.querySelector<HTMLElement>('li[data-key]')!.scrollIntoView = vi.fn();
    try {
      const canceledOpen = instance.open(100);
      const immediateOpen = instance.open(0);
      await expect(canceledOpen).resolves.toBeUndefined();
      await vi.advanceTimersByTimeAsync(0);
      await immediateOpen;
      expect(onBeforeOpen).toHaveBeenCalledOnce();
    } finally {
      instance.destroy();
      vi.useRealTimers();
    }

    document.body.innerHTML = '<select disabled><option>A</option></select>';
    const disabledBeforeOpen = vi.fn();
    const disabled = multipleSelect('select', { onBeforeOpen: disabledBeforeOpen }) as MultipleSelectInstance;
    await disabled.open(null);
    expect(disabledBeforeOpen).not.toHaveBeenCalled();
    expect(disabled.getDropElement()?.style.display).not.toBe('block');
    disabled.destroy();
  });

  it('starts open on initialization and shows the no-results message for empty data', async () => {
    document.body.innerHTML = '<select multiple></select>';
    vi.useFakeTimers();
    const instance = multipleSelect('select', { data: [], isOpen: true }) as MultipleSelectInstance;
    try {
      await vi.advanceTimersByTimeAsync(0);
      expect(instance.getDropElement()?.style.display).toBe('block');
      expect(instance.getDropElement()?.querySelector('.ms-select-all input')?.parentElement?.style.display).toBe('none');
      expect(instance.getDropElement()?.querySelector<HTMLElement>('.ms-no-results')?.style.display).toBe('block');
    } finally {
      instance.destroy();
      vi.useRealTimers();
    }
  });

  it('clears the filter before opening and skips duplicate normalized searches', async () => {
    document.body.innerHTML = '<select multiple><option>A</option><option>B</option></select>';
    const onFilter = vi.fn();
    const instance = multipleSelect('select', { filter: true, onFilter }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    for (const row of drop.querySelectorAll<HTMLElement>('li[data-key]')) {
      row.scrollIntoView = vi.fn();
    }
    const search = drop.querySelector<HTMLInputElement>('.ms-search input')!;
    search.value = 'stale';
    await instance.open(null);
    expect(search.value).toBe('');
    expect(document.activeElement).toBe(search);
    expect(onFilter).not.toHaveBeenCalled();
    instance.destroy();
  });

  it('clears selection and keeps body clicks inside the component from closing it', async () => {
    document.body.innerHTML = '<select multiple><option>A</option><option>B</option></select><button id="outside"></button>';
    const onClear = vi.fn();
    const onClose = vi.fn();
    const instance = multipleSelect('select', { showClear: true, onClear, onClose }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    for (const row of drop.querySelectorAll<HTMLElement>('li[data-key]')) {
      row.scrollIntoView = vi.fn();
    }
    instance.setSelects(['A']);
    instance.getParentElement().querySelector<HTMLElement>('.ms-icon-close')!.click();
    expect(instance.getSelects()).toEqual([]);
    expect(onClear).toHaveBeenCalledOnce();

    await instance.open(null);
    const records = (instance as any)._bindEventService.boundedEvents as Array<{
      element: Element;
      eventName: string;
      listener: EventListener;
    }>;
    const bodyClick = records.find(record => record.element === document.body && record.eventName === 'click')!.listener;
    const clickTarget = (target: HTMLElement) => {
      const event = new MouseEvent('click');
      Object.defineProperty(event, 'target', { value: target });
      bodyClick(event);
    };
    clickTarget(instance.getParentElement().querySelector('.ms-choice span') as HTMLElement);
    expect(drop.style.display).toBe('block');
    clickTarget(drop.querySelector('.ms-list span') as HTMLElement);
    expect(drop.style.display).toBe('block');
    clickTarget(document.querySelector<HTMLButtonElement>('#outside')!);
    expect(drop.style.display).toBe('none');
    expect(onClose).toHaveBeenCalledExactlyOnceWith('body.click');

    const brokenPathEvent = {
      composedPath: () => {
        throw new Error('path unavailable');
      },
      target: document.querySelector('#outside'),
    } as unknown as Event & { target: HTMLElement };
    expect((instance as any).getEventTarget(brokenPathEvent)).toBe(document.querySelector('#outside'));
    instance.destroy();
  });

  it('handles label, choice, and clear-icon clicks without toggling from the close icon', () => {
    document.body.innerHTML = '<label><span>Label</span><select multiple><option>A</option></select></label>';
    const instance = multipleSelect('select', { showClear: true }) as MultipleSelectInstance;
    const open = vi.spyOn(instance, 'open').mockResolvedValue();
    const close = vi.spyOn(instance, 'close');
    const label = document.querySelector('label')!;
    try {
      label.querySelector('span')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(open).not.toHaveBeenCalled();
      label.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(open).toHaveBeenCalledOnce();
      instance.getParentElement().querySelector<HTMLButtonElement>('.ms-choice')!.click();
      expect(open).toHaveBeenCalledTimes(2);
      instance.getParentElement().querySelector<HTMLElement>('.ms-icon-close')!.click();
      expect(open).toHaveBeenCalledTimes(2);
      instance.getOptions(false).isOpen = true;
      instance.getParentElement().querySelector<HTMLButtonElement>('.ms-choice')!.click();
      expect(close).toHaveBeenCalledExactlyOnceWith('toggle.close');
    } finally {
      open.mockRestore();
      close.mockRestore();
      instance.destroy();
    }
  });

  it('accepts one filtered result on Enter and closes on Tab for single selects', async () => {
    document.body.innerHTML = '<select><option value="a">Alpha</option><option value="b">Beta</option></select>';
    const onClose = vi.fn();
    const onBlur = vi.fn();
    const instance = multipleSelect('select', {
      filter: true,
      filterAcceptOnEnter: true,
      closeOnTab: true,
      onClose,
      onBlur,
    }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    for (const row of drop.querySelectorAll<HTMLElement>('li[data-key]')) {
      row.scrollIntoView = vi.fn();
    }
    const search = drop.querySelector<HTMLInputElement>('.ms-search input')!;
    search.value = 'Bet';
    search.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyT' }));
    search.dispatchEvent(new KeyboardEvent('keyup', { code: 'Enter' }));
    expect(instance.getSelects()).toEqual(['b']);
    expect(onClose).toHaveBeenCalledExactlyOnceWith('key.enter');

    for (const row of drop.querySelectorAll<HTMLElement>('li[data-key]')) {
      row.scrollIntoView = vi.fn();
    }
    await instance.open(null);
    onBlur.mockClear();
    drop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab' }));
    expect(onBlur).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenLastCalledWith('blur');
    instance.destroy();
  });

  it('moves focus between the option list, OK button, and filter input', async () => {
    document.body.innerHTML = '<select multiple><option>A</option><option>B</option></select>';
    const instance = multipleSelect('select', { filter: true, showOkButton: true }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    for (const row of drop.querySelectorAll<HTMLElement>('li[data-key]')) {
      row.scrollIntoView = vi.fn();
    }
    await instance.open(null);
    const okButton = drop.querySelector<HTMLButtonElement>('.ms-ok-button')!;
    drop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab' }));
    expect(document.activeElement).toBe(okButton);
    drop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', shiftKey: true }));
    expect(document.activeElement).toBe(drop.querySelector('.ms-search input'));
    drop.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: false }));
    expect(instance.getSelects()).toEqual([]);
    okButton.click();
    expect(drop.style.display).toBe('none');
    instance.destroy();
  });

  it('updates hover highlights and handles Escape on the dropdown and parent', async () => {
    document.body.innerHTML = '<select><option>A</option><option>B</option><option disabled>C</option></select>';
    const instance = multipleSelect('select') as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    for (const row of drop.querySelectorAll<HTMLElement>('li[data-key]')) {
      row.scrollIntoView = vi.fn();
    }
    await instance.open(null);
    const beta = drop.querySelector<HTMLElement>('li[data-key="option_1"] span')!;
    beta.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, clientX: 10, clientY: 10 }));
    expect(beta.closest('li')?.classList.contains('highlighted')).toBe(true);
    beta.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, clientX: 10, clientY: 10 }));
    const disabled = drop.querySelector<HTMLElement>('li[data-key="option_2"] span')!;
    disabled.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, clientX: 11, clientY: 10 }));
    expect(disabled.closest('li')?.classList.contains('highlighted')).toBe(false);
    drop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(drop.style.display).toBe('none');

    await instance.open(null);
    instance.getParentElement().dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }));
    expect(drop.style.display).toBe('none');
    instance.destroy();
  });

  it('handles bubbling Escape once for nested and portaled dropdowns', async () => {
    document.body.innerHTML = '<div id="modal"></div><select><option>Alpha</option></select>';
    const onBeforeClose = vi.fn(() => false);
    const onClose = vi.fn();
    const instance = multipleSelect('select', { onBeforeClose, onClose }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const choice = instance.getParentElement().querySelector<HTMLElement>('.ms-choice')!;

    await instance.open(null);
    drop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
    expect(onBeforeClose).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
    expect(drop.style.display).toBe('block');
    expect(document.activeElement).toBe(choice);

    onBeforeClose.mockReturnValue(true);
    drop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
    expect(onBeforeClose).toHaveBeenCalledTimes(2);
    expect(onClose).toHaveBeenCalledExactlyOnceWith('key.escape');
    expect(drop.style.display).toBe('none');
    expect(document.activeElement).toBe(choice);
    instance.destroy();

    const portalClose = vi.fn();
    const portal = multipleSelect('select', { container: '#modal', onClose: portalClose }) as MultipleSelectInstance;
    const portalDrop = portal.getDropElement()!;
    await portal.open(null);
    expect(portalDrop.parentElement).toBe(document.querySelector('#modal'));
    portalDrop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
    expect(portalClose).toHaveBeenCalledExactlyOnceWith('key.escape');
    expect(portalDrop.style.display).toBe('none');
    expect(portalDrop.parentElement).toBe(portal.getParentElement());
    expect(document.activeElement).toBe(portal.getParentElement().querySelector('.ms-choice'));
    portal.destroy();
  });

  it('keeps the dropdown open on Escape when keepOpen is enabled', async () => {
    document.body.innerHTML = '<select><option>Alpha</option></select>';
    const onClose = vi.fn();
    const instance = multipleSelect('select', { keepOpen: true, onClose }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    await instance.open(null);
    drop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
    expect(drop.style.display).toBe('block');
    expect(onClose).not.toHaveBeenCalled();
    instance.destroy();
  });

  it('reconciles the keyboard highlight after filtering and clears it for no matches', async () => {
    document.body.innerHTML = '<select><option value="1">One</option><option value="2">Two</option></select>';
    const instance = multipleSelect('select', { filter: true }) as MultipleSelectInstance;
    const drop = instance.getDropElement()!;
    const list = drop.querySelector('ul')!;
    const search = drop.querySelector<HTMLInputElement>('.ms-search input')!;
    await instance.open(null);
    expect(list.querySelector<HTMLLIElement>('li.highlighted')?.dataset.key).toBe('option_0');

    search.value = 'Two';
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 't', code: 'KeyT' }));
    const highlighted = list.querySelector<HTMLLIElement>('li.highlighted');
    expect(highlighted?.dataset.key).toBe('option_1');
    expect((instance as any)._currentSelectedElm).toBe(highlighted);
    expect((instance as any)._currentHighlightIndex).toBe(0);

    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(instance.getSelects()).toEqual(['2']);

    search.value = 'missing';
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 'm', code: 'KeyM' }));
    expect((instance as any)._currentSelectedElm).toBeUndefined();
    expect((instance as any)._currentHighlightIndex).toBe(-1);
    expect((instance as any).lastFocusedItemKey).toBe('');
    instance.destroy();
  });

  it('recalculates optgroup state before creating filtered virtual rows', () => {
    document.body.innerHTML = '<select multiple></select>';
    const options = Array.from({ length: 220 }, (_, index) => ({ text: `X ${index}`, value: String(index) }));
    options.push({
      type: 'optgroup' as const,
      label: 'Group',
      children: [
        { text: 'X selected', value: 'selected', selected: true },
        { text: 'Y unselected', value: 'unselected' },
      ],
    } as any);
    const instance = multipleSelect('select', { data: options, filter: true }) as MultipleSelectInstance;
    const group = (instance.getData() as any[])[220];
    const search = instance.getDropElement()!.querySelector<HTMLInputElement>('.ms-search input')!;
    search.value = 'X';
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 'x', code: 'KeyX' }));

    const virtualRows = (instance as any).virtualScroll.rows as Array<{ props?: { dataset?: { key?: string }; ariaSelected?: string } }>;
    const groupRow = virtualRows.find(row => row.props?.dataset?.key === group._key);
    expect(group.selected).toBe(true);
    expect(groupRow?.props?.ariaSelected).toBe('true');
    instance.destroy();
  });
});
