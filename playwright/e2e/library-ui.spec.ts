import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const libraryBundle = readFileSync(resolve(__dirname, '../../packages/multiple-select-vanilla/dist/index.js'), 'utf8');
const libraryCss = readFileSync(resolve(__dirname, '../../packages/multiple-select-vanilla/dist/styles/css/multiple-select.css'), 'utf8');

test.beforeEach(async ({ page }) => {
  await page.route('**/__playwright__/multiple-select-vanilla.js', route =>
    route.fulfill({ contentType: 'text/javascript', body: libraryBundle }),
  );
  await page.goto('/');
  await page.setContent('<!doctype html><html><body></body></html>');
  await page.addStyleTag({ content: libraryCss });
  await page.evaluate(async (moduleUrl: string) => {
    (window as any).auditLibrary = await import(moduleUrl);
  }, '/__playwright__/multiple-select-vanilla.js');
});

test('native selects with inline dimensions stay hidden and recover their styles on destroy', async ({ page }) => {
  await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const before = document.createElement('div');
    before.id = 'before-select';
    const select = document.createElement('select');
    select.id = 'styled-select';
    select.style.cssText = 'display: inline-block; width: 320px; height: 80px;';
    select.append(new Option('One', '1'));
    const after = document.createElement('div');
    after.id = 'after-select';
    document.body.append(before, select, after);
    (window as any).styledSelect = multipleSelect(select, { width: 250 });
  });

  const select = page.locator('#styled-select');
  await expect(select).toBeHidden();
  await expect(page.locator('.ms-choice')).toBeVisible();

  // The offscreen class must clip the select even if its display is changed while mounted.
  await select.evaluate(element => {
    element.style.display = 'block';
  });
  await expect(select).toHaveCSS('position', 'absolute');
  await expect(select).toHaveCSS('clip', 'rect(0px, 0px, 0px, 0px)');
  await expect(select).toHaveCSS('width', '1px');
  await expect(select).toHaveCSS('height', '1px');
  await select.evaluate(element => {
    element.style.display = 'none';
  });

  await page.evaluate(() => (window as any).styledSelect.destroy());
  await expect(select).toBeVisible();
  await expect(select).toHaveCSS('display', 'inline-block');
  await expect(select).toHaveCSS('width', '320px');
  await expect(select).toHaveCSS('height', '80px');
  const siblingOrder = await page.locator('body').evaluate(element => Array.from(element.children, child => child.id));
  expect(siblingOrder).toEqual(['before-select', 'styled-select', 'after-select']);
});

test('widths preserve CSS units and numeric option or dataset values use pixels', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const measureWidths = (config: { width?: number | string; dropWidth?: number } = {}, nativeWidth = '', dataWidth = '') => {
      const select = document.createElement('select');
      select.style.width = nativeWidth;
      if (dataWidth) {
        select.dataset.width = dataWidth;
      }
      document.body.append(select);
      const instance = multipleSelect(select, config);
      const widths = [instance.getParentElement().style.width, instance.getDropElement().style.width];
      instance.destroy();
      select.remove();
      return widths;
    };
    return [
      measureWidths({ width: '50%' }),
      measureWidths({ width: '12rem', dropWidth: 250 }),
      measureWidths({ width: 180 }),
      measureWidths({}, '', '210'),
      measureWidths({}, '230px'),
    ];
  });
  expect(result).toEqual([
    ['50%', '50%'],
    ['12rem', '250px'],
    ['180px', '180px'],
    ['210px', ''],
    ['230px', ''],
  ]);
});

test('automatic dropdown sizing compares CSS widths in rendered pixels', async ({ page }) => {
  const widths = await page.evaluate(async () => {
    const { multipleSelect } = (window as any).auditLibrary;
    document.body.style.width = '320px';
    const style = document.createElement('style');
    style.textContent = '.ms-drop ul li span { white-space: nowrap; }';
    document.head.append(style);
    const label = 'A very long option label that should widen the dropdown '.repeat(8);
    const configs = [{ width: '12rem' }, { width: '200px' }, { width: '50%' }, { width: 240, dropWidth: 120 }];
    const results = [];

    for (const options of configs) {
      const select = document.createElement('select');
      select.multiple = true;
      select.append(new Option(label, 'long'));
      document.body.append(select);
      const instance = multipleSelect(select, options);
      const drop = instance.getDropElement()!;
      await instance.open(null);
      const beforeWidth = drop.getBoundingClientRect().width;
      instance.close();
      instance.getOptions(false).autoAdjustDropWidthByTextSize = true;
      await instance.open(null);
      results.push({ beforeWidth, afterWidth: drop.getBoundingClientRect().width, styleWidth: drop.style.width });
      instance.destroy();
      select.remove();
    }

    return results;
  });

  expect(widths.map(({ beforeWidth, afterWidth, styleWidth }) => afterWidth > beforeWidth && /^\d+(\.\d+)?px$/.test(styleWidth))).toEqual([
    true,
    true,
    true,
    true,
  ]);
});

test('disabled group labels override group font weight and highlights override select-all hover', async ({ page }) => {
  await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    select.innerHTML =
      '<optgroup label="Disabled" disabled><option>One</option></optgroup><optgroup label="Enabled"><option>Two</option></optgroup>';
    document.body.append(select);
    const instance = multipleSelect(select, { width: 250, filter: true });
    const drop = instance.getDropElement();
    drop.style.setProperty('--ms-drop-optgroup-font-weight', '700');
    drop.style.setProperty('--ms-select-all-text-hover-color', 'rgb(255, 0, 0)');
    drop.style.setProperty('--ms-option-highlight-bg-color', 'rgb(0, 128, 0)');
    instance.open();
  });

  await expect(page.locator('label.optgroup.disabled')).toHaveCSS('font-weight', '400');
  await expect(page.locator('label.optgroup:not(.disabled)')).toHaveCSS('font-weight', '700');
  await expect(page.locator('.ms-search input')).toBeVisible();

  const selectAll = page.locator('.ms-select-all');
  await selectAll.hover();
  await expect(selectAll).toHaveClass(/highlighted/);
  await expect(selectAll).toHaveCSS('background-color', 'rgb(0, 128, 0)');
  await selectAll.evaluate(element => element.classList.remove('highlighted'));
  await expect(selectAll).toHaveCSS('background-color', 'rgb(255, 0, 0)');
});

test('selection preserves numeric coercion, strict native values, false, zero, and NaN', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    select.append(new Option('one', '1'), new Option('two', '2'));
    document.body.append(select);
    const instance = multipleSelect(select, {
      data: [
        { text: 'number', value: 1 },
        { text: 'string', value: '1' },
        { text: 'padded', value: '01' },
        { text: 'zero', value: 0 },
        { text: 'false', value: false },
        { text: 'nan', value: NaN },
      ],
    });
    instance.setSelects([1, 0, false, NaN]);
    const labels = instance.getSelects('text');
    const native = Array.from(select.selectedOptions, option => option.value);
    instance.setSelects(['01']);
    return { labels, native, padded: instance.getSelects() };
  });
  expect(result).toEqual({ labels: ['number', 'string', 'zero', 'false', 'nan'], native: ['1'], padded: ['01'] });
});

test('setSelects by text skips whitespace nodes in native optgroups', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    select.innerHTML = '<optgroup label="Group">\n<option value="a">A &amp; B</option>\n<option value="c">C</option>\n</optgroup>';
    document.body.append(select);
    const instance = multipleSelect(select);
    instance.setSelects(['A & B'], 'text');
    return {
      values: instance.getSelects(),
      native: Array.from(select.selectedOptions, option => option.value),
    };
  });
  expect(result).toEqual({ values: ['a'], native: ['a'] });
});

test('bulk selection keeps distinct eligibility rules for grouped options', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    select.innerHTML = `
      <optgroup label="Group">
        <option value="a">Hit A</option>
        <option value="b">Other B</option>
        <option value="c" disabled>Hit C</option>
        <option value="divider" data-divider="true">Hit divider</option>
      </optgroup>
      <option value="d">Hit D</option>
    `;
    document.body.append(select);
    const instance = multipleSelect(select, { filter: true });
    const search = instance.getDropElement().querySelector('.ms-search input');
    search.value = 'hit';
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 't' }));

    instance.checkAll();
    const checked = instance.getSelects();
    instance.uncheckAll();
    const unchecked = instance.getSelects();
    instance.checkAll();
    instance.checkInvert();
    return { checked, unchecked, inverted: instance.getSelects() };
  });
  expect(result).toEqual({ checked: ['a', 'd'], unchecked: [], inverted: ['b', 'c'] });
});

test('setData synchronizes Select All with replacement selections before dispatching change', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    document.body.append(select);
    const aggregateEvents: string[] = [];
    const instance = multipleSelect(select, {
      data: ['Old'],
      onCheckAll: () => aggregateEvents.push('all'),
      onUncheckAll: () => aggregateEvents.push('none'),
    });
    instance.checkAll();
    aggregateEvents.length = 0;

    const drop = instance.getDropElement();
    const selectAll = drop.querySelector('.ms-select-all input');
    const icon = drop.querySelector('.ms-select-all .ms-icon');
    const changes: unknown[] = [];
    select.addEventListener('change', () => {
      changes.push([instance.getSelects(), selectAll.checked, selectAll.getAttribute('aria-checked'), icon.className]);
    });
    instance.setData([{ text: 'A', value: 'a', selected: true }, 'B']);
    instance.setData([{ text: 'C', value: 'c', selected: true }]);
    instance.setData(['D']);
    return { aggregateEvents, changes };
  });
  expect(result).toEqual({
    aggregateEvents: [],
    changes: [
      [['a'], false, 'false', 'ms-icon ms-icon-partial-all'],
      [['c'], true, 'true', 'ms-icon ms-icon-check'],
      [[], false, 'false', 'ms-icon ms-icon-uncheck'],
    ],
  });
});

test('setData retains replacement data when a native select is refreshed', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const nativeSelect = document.createElement('select');
    nativeSelect.multiple = true;
    nativeSelect.innerHTML = '<option value="native">Native</option>';
    document.body.append(nativeSelect);
    const nativeInstance = multipleSelect(nativeSelect);
    nativeInstance.setData([{ text: 'Replacement', value: 'replacement', selected: true }]);
    nativeInstance.refresh();
    const refreshedNativeData = {
      values: nativeInstance.getSelects(),
      rows: Array.from(nativeInstance.getDropElement().querySelectorAll('li[data-key] span'), (span: Element) => span.textContent),
    };
    return refreshedNativeData;
  });
  expect(result).toEqual({ values: ['replacement'], rows: ['Replacement'] });
});

test('setData rebuilds filter controls once and preserves query and focus', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    document.body.append(select);
    let checkAllCalls = 0;
    const onCheckAll = () => checkAllCalls++;
    const instance = multipleSelect(select, {
      data: ['abc', 'def'],
      filter: true,
      selectAll: true,
      showOkButton: true,
      onCheckAll,
    });
    const drop = instance.getDropElement();
    await instance.open(null);
    let search = drop.querySelector('.ms-search input');
    search.value = 'abc';
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 'c' }));
    search.focus();

    for (let index = 0; index < 3; index++) {
      instance.setData(
        [
          { text: `abc ${index}`, value: `a${index}` },
          { text: `def ${index}`, value: `d${index}` },
        ],
        true,
      );
      search = drop.querySelector('.ms-search input');
      search.dispatchEvent(new KeyboardEvent('keyup', { key: 'c' }));
    }

    const controls = {
      searches: drop.querySelectorAll('.ms-search').length,
      selectAll: drop.querySelectorAll('.ms-select-all').length,
      okButtons: drop.querySelectorAll('.ms-ok-button').length,
      searchValue: search.value,
      focused: document.activeElement === search,
      visibleRows: Array.from(drop.querySelectorAll('li[data-key] span'), (span: Element) => span.textContent),
    };
    drop.querySelector('.ms-select-all input').click();
    return { controls, selected: instance.getSelects(), checkAllCalls };
  });

  expect(result.controls).toEqual({
    searches: 1,
    selectAll: 1,
    okButtons: 1,
    searchValue: 'abc',
    focused: true,
    visibleRows: ['abc 2'],
  });
  expect(result.selected).toEqual(['a2']);
  expect(result.checkAllCalls).toBe(1);
});

test('Select All stays unchecked without eligible rows and hides on empty results', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    document.body.append(select);
    const aggregateCallbacks: string[] = [];
    const instance = multipleSelect(select, {
      data: ['Initial'],
      filter: true,
      onCheckAll: () => aggregateCallbacks.push('all'),
      onUncheckAll: () => aggregateCallbacks.push('none'),
    });
    const drop = instance.getDropElement();
    const readState = () => {
      const wrapper = drop.querySelector('.ms-select-all');
      const input = wrapper.querySelector('input');
      const icon = wrapper.querySelector('.ms-icon');
      return {
        checked: input.checked,
        ariaChecked: input.getAttribute('aria-checked'),
        icon: icon.className,
        display: wrapper.style.display,
        noResultsDisplay: drop.querySelector('.ms-no-results').style.display,
      };
    };
    const changes: unknown[] = [];
    select.addEventListener('change', () => changes.push(readState()));

    instance.setData([]);
    const empty = readState();
    instance.setData([{ text: 'Disabled', value: 'disabled', disabled: true }]);
    const disabledOnly = readState();
    instance.setData([{ text: 'Divider', value: 'divider', divider: 'rule' }]);
    const dividerOnly = readState();
    instance.setData([
      {
        type: 'optgroup',
        label: 'Group',
        children: [
          { text: 'Selected', value: 'selected', selected: true },
          { text: 'Other', value: 'other', selected: true },
        ],
      },
    ]);
    const grouped = readState();
    const callbacksBeforeFilter = aggregateCallbacks.slice();
    const search = drop.querySelector('.ms-search input');
    search.value = 'no match';
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 'h' }));
    const noMatch = readState();

    return { empty, disabledOnly, dividerOnly, grouped, noMatch, callbacksBeforeFilter, changes };
  });

  const unchecked = { checked: false, ariaChecked: 'false', icon: 'ms-icon ms-icon-uncheck' };
  expect(result.empty).toMatchObject({ ...unchecked, display: 'none', noResultsDisplay: 'block' });
  expect(result.disabledOnly).toMatchObject({ ...unchecked, display: 'block', noResultsDisplay: 'none' });
  expect(result.dividerOnly).toMatchObject({ ...unchecked, display: 'block', noResultsDisplay: 'none' });
  expect(result.grouped).toMatchObject({
    checked: true,
    ariaChecked: 'true',
    icon: 'ms-icon ms-icon-check',
    display: 'block',
    noResultsDisplay: 'none',
  });
  expect(result.noMatch).toMatchObject({ ...unchecked, display: 'none', noResultsDisplay: 'block' });
  expect(result.callbacksBeforeFilter).toEqual([]);
  expect(result.changes[0]).toMatchObject(result.empty);
});

test('setData accepts boolean primitive options and keeps false selectable', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    document.body.append(select);
    const instance = multipleSelect(select, { data: [true, false] });
    const labels = Array.from(instance.getDropElement().querySelectorAll('li[data-key] span'), (span: Element) => span.textContent);
    instance.setSelects([false]);
    return { labels, selected: instance.getSelects() };
  });
  expect(result).toEqual({ labels: ['true', 'false'], selected: [false] });
});

test('stale lazy data cannot replace a select mounted after teardown', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    document.body.append(select);
    let resolveStale: (data: any[]) => void = () => {};
    const oldInstance = multipleSelect(select, {
      lazyData: (resolve: (data: any[]) => void) => {
        resolveStale = resolve;
      },
    });
    await oldInstance.open(null);
    oldInstance.destroy();

    select.innerHTML = '<option selected value="live">Live</option>';
    const changes: unknown[] = [];
    select.addEventListener('change', () => changes.push(Array.from(select.options, option => option.value)));
    const currentInstance = multipleSelect(select);
    resolveStale([{ text: 'Stale', value: 'stale', selected: true }]);

    return {
      values: currentInstance.getSelects(),
      nativeOptions: Array.from(select.options, option => option.value),
      renderedRows: Array.from(currentInstance.getDropElement().querySelectorAll('li[data-key] span'), (span: Element) => span.textContent),
      changes,
    };
  });

  expect(result).toEqual({ values: ['live'], nativeOptions: ['live'], renderedRows: ['Live'], changes: [] });
});

test('synchronous lazy failure stays visible without a loading indicator', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    document.body.append(select);
    const instance = multipleSelect(select, {
      lazyData: (_resolve: (data: any[]) => void, reject: (error: string) => void) => reject('Sync failure'),
    });
    await instance.open(null);
    const drop = instance.getDropElement();
    return {
      loading: drop.querySelector('.ms-loading') !== null,
      failure: drop.querySelector('.ms-lazy-failed span')?.textContent,
      noResults: drop.querySelector('.ms-no-results') !== null,
    };
  });

  expect(result).toEqual({ loading: false, failure: 'Sync failure', noResults: false });
});

test('virtual setData, refresh, and filtering retain the active list and scroll listeners', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    document.body.append(select);
    const data = (prefix: string) => Array.from({ length: 1000 }, (_, i) => ({ text: `${prefix} ${i}`, value: String(i) }));
    const instance = multipleSelect(select, { data: data('Old'), filter: true, width: 250 });
    instance.setData(data('New'));
    instance.refresh();
    await instance.open(null);
    const drop = instance.getDropElement();
    const list = drop.querySelector('ul');
    const initial = list.querySelector('li[data-key] span').textContent;
    const input = drop.querySelector('.ms-search input');
    input.value = 'New 999';
    input.dispatchEvent(new KeyboardEvent('keyup', { key: '9' }));
    const filtered = list.querySelector('li[data-key] span').textContent;
    input.value = '';
    input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Backspace' }));
    list.scrollTop = list.scrollHeight;
    list.dispatchEvent(new Event('scroll'));
    const last = list.querySelector('li[data-key="option_999"] span')?.textContent;
    instance.check('999');
    const checked = list.querySelector('input[data-key="option_999"]')?.checked;
    list.scrollTop = 0;
    list.dispatchEvent(new Event('scroll'));
    list.scrollTop = list.scrollHeight;
    list.dispatchEvent(new Event('scroll'));
    return { initial, filtered, last, checked, restored: list.querySelector('input[data-key="option_999"]')?.checked };
  });
  expect(result).toEqual({ initial: 'New 0', filtered: 'New 999', last: 'New 999', checked: true, restored: true });
});

test('plain option labels skip HTML decoding and special characters retain textarea semantics', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    document.body.append(select);
    const labels = ['Español 🦄 >', 0, 'A &amp; B', '&#55358;&#56708;', '<b>Literal</b>', 'A\r\nB', 'A\0B'];
    const original = document.createElement;
    let textareas = 0;
    document.createElement = ((tag: string, ...args: any[]) => {
      if (tag === 'textarea') {
        textareas++;
      }
      return original.call(document, tag, ...args);
    }) as typeof document.createElement;
    try {
      const instance = multipleSelect(select, { data: labels });
      const text = Array.from(instance.getDropElement().querySelectorAll('li[data-key] label > span'), span => (span as Element).textContent);
      return { text, textareas };
    } finally {
      document.createElement = original;
    }
  });
  expect(result).toEqual({ text: ['Español 🦄 >', '0', 'A & B', '🦄', '<b>Literal</b>', 'A\nB', 'AB'], textareas: 5 });
});

test('cached text rows reflect mutable labels and selection without decoding the entire list again', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    document.body.append(select);
    const data = Array.from({ length: 10000 }, (_, i) => ({ text: `Item &amp; ${i}`, value: String(i) }));
    const instance = multipleSelect(select, { data, width: 250, filter: true });
    const original = document.createElement;
    let textareas = 0;
    document.createElement = ((tag: string, ...args: any[]) => {
      if (tag === 'textarea') {
        textareas++;
      }
      return original.call(document, tag, ...args);
    }) as typeof document.createElement;
    try {
      data[1].text = 'Changed &amp; label';
      instance.check('1');
    } finally {
      document.createElement = original;
    }
    const drop = instance.getDropElement();
    const values = instance.getSelects();
    const input = drop.querySelector('.ms-search input');
    input.value = 'Changed';
    input.dispatchEvent(new KeyboardEvent('keyup', { key: 'd' }));
    return { textareas, values, text: drop.querySelector('li[data-key="option_1"] span').textContent };
  });
  expect(result.values).toEqual(['1']);
  expect(result.text).toBe('Changed & label');
  expect(result.textareas).toBeLessThan(5);
});

test('custom rendering callbacks keep running after selection changes', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    document.body.append(select);
    let styles = 0;
    let sanitizations = 0;
    const instance = multipleSelect(select, {
      data: Array.from({ length: 1000 }, (_, i) => ({ text: `Item ${i}`, value: String(i) })),
      renderOptionLabelAsHtml: true,
      sanitizer: (text: string) => {
        sanitizations++;
        return text;
      },
      cssStyler: () => {
        styles++;
        return null;
      },
    });
    styles = 0;
    sanitizations = 0;
    instance.check('1');
    return { styles, sanitizations };
  });
  expect(result).toEqual({ styles: 1000, sanitizations: 1001 });
});

test('filtering preserves custom parser order and grouped children with whitespace', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    select.innerHTML =
      '<optgroup label="Group">\n<option value="1">Alpha</option>\n<option value="2">Beta</option>\n</optgroup><option value="3">Gamma</option>';
    document.body.append(select);
    const parsed: string[] = [];
    const parents: boolean[] = [];
    const instance = multipleSelect(select, {
      filter: true,
      diacriticParser: (text: string) => {
        parsed.push(text);
        return text;
      },
      customFilter: (args: any) => {
        parents.push('parent' in args);
        return args.text.includes(args.search);
      },
    });
    const input = instance.getDropElement().querySelector('.ms-search input');
    input.value = 'a';
    input.dispatchEvent(new KeyboardEvent('keyup', { key: 'a' }));
    return { parsed, parents };
  });
  expect(result).toEqual({ parsed: ['alpha', 'a', 'beta', 'a', 'gamma', 'a'], parents: [true, true, false] });
});

test('event teardown handles capture, collections, omitted callbacks, and rebinding', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { BindingEventService } = (window as any).auditLibrary;
    const service = new BindingEventService({ distinctEvent: true });
    const parent = document.createElement('div');
    parent.append(document.createElement('button'), document.createElement('button'));
    document.body.append(parent);
    const buttons = parent.querySelectorAll('button');
    let calls = 0;
    const listener = () => calls++;
    service.bind(buttons, ['click', 'focus'], listener, { capture: true }, 'buttons');
    service.unbind(buttons, ['click', 'focus']);
    buttons.forEach(button => {
      button.click();
      button.focus();
    });
    const afterUnbind = calls;
    service.bind(buttons, 'click', listener, true, 'buttons');
    const rebound = service.hasBinding(buttons[0], ['click', 'focus']);
    service.unbindAll('buttons');
    buttons.forEach(button => button.click());
    // The existing getter exposes a live array. Mutations must still affect distinct binding checks.
    const records = service.boundedEvents;
    records.push({ element: buttons[0], eventName: 'click', listener });
    service.bind(buttons[0], 'click', listener);
    return { afterUnbind, afterUnbindAll: calls, rebound, exposedRecords: records.length };
  });
  expect(result).toEqual({ afterUnbind: 0, afterUnbindAll: 0, rebound: true, exposedRecords: 1 });
});

test('virtual reset uses replacement rows and unchanged cache checks preserve mounted elements', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { VirtualScroll } = (window as any).auditLibrary;
    const list = document.createElement('ul');
    list.style.height = '200px';
    list.style.overflow = 'auto';
    document.body.append(list);
    const rows = (prefix: string) =>
      Array.from({ length: 1000 }, (_, i) => ({
        tagName: 'li',
        props: { textContent: `${prefix} ${i}`, style: { height: '20px' } },
      }));
    const scroller = new VirtualScroll({ rows: rows('Old'), scrollEl: list, contentEl: list, callback: () => {} });
    scroller.reset(rows('New'));
    const first = list.firstChild;
    scroller.initDOM(scroller.rows);
    const retained = first === list.firstChild;
    list.scrollTop = 3010;
    list.dispatchEvent(new Event('scroll'));
    const text = list.querySelector('li:not(.virtual-scroll-top)')?.textContent;
    scroller.reset([]);
    return { retained, text, empty: list.children.length, start: scroller.dataStart, end: scroller.dataEnd };
  });
  expect(result).toEqual({ retained: true, text: 'New 150', empty: 0, start: 0, end: 0 });
});

test('unchanged option updates preserve the instance and destroy settles delayed opening', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    document.body.append(select);
    let destroys = 0;
    let opens = 0;
    const instance = multipleSelect(select, { data: ['one'], width: 250, onDestroy: () => destroys++, onOpen: () => opens++ });
    const parent = instance.getParentElement();
    instance.refreshOptions({ width: 250 });
    const unchanged = parent === instance.getParentElement() && destroys === 0;
    const opening = instance.open(10);
    instance.destroy();
    await opening;
    await new Promise(resolve => setTimeout(resolve, 30));
    return { unchanged, opens, destroys };
  });
  expect(result).toEqual({ unchanged: true, opens: 0, destroys: 1 });
});

test('canceled clicks restore controls, filtered Enter selects encoded values, and Escape closes once', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { multipleSelect } = (window as any).auditLibrary;

    const canceledSelect = document.createElement('select');
    canceledSelect.multiple = true;
    canceledSelect.append(new Option('Alpha', 'a'));
    document.body.append(canceledSelect);
    let clickCalls = 0;
    const canceled = multipleSelect(canceledSelect, { onBeforeClick: () => false, onClick: () => clickCalls++ });
    const canceledInput = canceled.getDropElement().querySelector('input[data-key]');
    canceledInput.click();
    const canceledState = {
      checked: canceledInput.checked,
      selected: canceledInput.closest('li').getAttribute('aria-selected'),
      values: canceled.getSelects(),
      clickCalls,
    };
    canceled.destroy();

    const encodedSelect = document.createElement('select');
    document.body.append(encodedSelect);
    const encoded = multipleSelect(encodedSelect, {
      data: [{ text: 'Alpha', value: 'a b' }],
      single: true,
      filter: true,
      filterAcceptOnEnter: true,
    });
    await encoded.open(null);
    const search = encoded.getDropElement().querySelector('.ms-search input');
    search.value = 'Alpha';
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 'a', code: 'KeyA' }));
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter' }));
    const encodedValues = encoded.getSelects();
    encoded.destroy();

    const escapeSelect = document.createElement('select');
    escapeSelect.append(new Option('Alpha', 'a'));
    document.body.append(escapeSelect);
    let closeCalls = 0;
    const escaped = multipleSelect(escapeSelect, { onClose: () => closeCalls++ });
    await escaped.open(null);
    escaped.getDropElement().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
    const escapeState = {
      closeCalls,
      display: escaped.getDropElement().style.display,
      focusRestored: document.activeElement === escaped.getParentElement().querySelector('.ms-choice'),
    };
    escaped.destroy();

    return { canceledState, encodedValues, escapeState };
  });

  expect(result).toEqual({
    canceledState: { checked: false, selected: 'false', values: [], clickCalls: 0 },
    encodedValues: ['a b'],
    escapeState: { closeCalls: 1, display: 'none', focusRestored: true },
  });
});

test('filtering keeps the keyboard target live and creates accurate virtual group state', async ({ page }) => {
  const highlight = await page.evaluate(async () => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.innerHTML = '<option value="1">One</option><option value="2">Two</option>';
    document.body.append(select);
    const instance = multipleSelect(select, { filter: true });
    await instance.open(null);
    const drop = instance.getDropElement();
    const list = drop.querySelector('ul');
    const search = drop.querySelector('.ms-search input');
    const initialKey = list.querySelector('li.highlighted')?.dataset.key;
    search.value = 'Two';
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 't', code: 'KeyT' }));
    const highlighted = list.querySelector('li.highlighted');
    const highlightedKey = highlighted?.dataset.key;
    const highlightIndex = instance._currentHighlightIndex;
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    const selected = instance.getSelects();
    search.value = 'missing';
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 'm', code: 'KeyM' }));
    const emptyHighlight = {
      selected: instance._currentSelectedElm !== undefined,
      index: instance._currentHighlightIndex,
      key: instance.lastFocusedItemKey,
    };
    instance.destroy();
    return { initialKey, highlightedKey, highlightIndex, selected, emptyHighlight };
  });
  expect(highlight).toEqual({
    initialKey: 'option_0',
    highlightedKey: 'option_1',
    highlightIndex: 0,
    selected: ['2'],
    emptyHighlight: { selected: false, index: -1, key: '' },
  });

  const virtualGroup = await page.evaluate(async () => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    document.body.append(select);
    const options = Array.from({ length: 220 }, (_, index) => ({ text: `X ${index}`, value: String(index), selected: true }));
    options.push({
      type: 'optgroup',
      label: 'Group',
      children: [
        { text: 'X selected', value: 'selected', selected: true },
        { text: 'Y unselected', value: 'unselected' },
      ],
    } as any);
    const order: string[] = [];
    const instance = multipleSelect(select, {
      data: options,
      filter: true,
      onCheckAll: () => order.push('checkAll'),
      onChange: (event: any) => order.push(`change:${event.eventName}`),
      onFilter: (value: string) => order.push(`filter:${value}`),
    });
    await instance.open(null);
    order.length = 0;
    const drop = instance.getDropElement();
    const list = drop.querySelector('ul');
    const search = drop.querySelector('.ms-search input');
    const group = instance.getData()[220];
    search.value = 'X';
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 'x', code: 'KeyX' }));
    list.scrollTop = list.scrollHeight;
    list.dispatchEvent(new Event('scroll'));
    const groupAfterFilter = {
      selected: group.selected,
      ariaSelected: list.querySelector(`li[data-key="${group._key}"]`)?.getAttribute('aria-selected'),
    };
    const callbackOrder = order.slice();

    search.value = '';
    search.dispatchEvent(new KeyboardEvent('keyup', { key: 'Backspace', code: 'Backspace' }));
    list.scrollTop = list.scrollHeight;
    list.dispatchEvent(new Event('scroll'));
    const groupAfterClear = {
      selected: group.selected,
      ariaSelected: list.querySelector(`li[data-key="${group._key}"]`)?.getAttribute('aria-selected'),
    };
    instance.destroy();
    return { groupAfterFilter, callbackOrder, groupAfterClear };
  });
  expect(virtualGroup).toEqual({
    groupAfterFilter: { selected: true, ariaSelected: 'true' },
    callbackOrder: ['checkAll', 'change:onCheckAll', 'filter:X'],
    groupAfterClear: { selected: false, ariaSelected: 'false' },
  });
});

test('reuses decoded labels beyond 1,000 rows in repeated browser text selection', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { multipleSelect } = (window as any).auditLibrary;
    const select = document.createElement('select');
    select.multiple = true;
    document.body.append(select);
    const data = Array.from({ length: 3000 }, (_, index) => ({ text: `A &amp; ${index}`, value: String(index) }));
    const instance = multipleSelect(select, { data });
    const originalCreateElement = document.createElement;
    let textareas = 0;
    document.createElement = ((tag: string, ...args: any[]) => {
      if (tag === 'textarea') {
        textareas++;
      }
      return originalCreateElement.call(document, tag, ...args);
    }) as typeof document.createElement;

    try {
      instance.setSelects(['A & 2000'], 'text');
      textareas = 0;
      for (let i = 0; i < 5; i++) {
        instance.setSelects(['A & 2000'], 'text');
      }
      return { textareas, selected: instance.getSelects() };
    } finally {
      document.createElement = originalCreateElement;
      instance.destroy();
    }
  });
  expect(result).toEqual({ textareas: 0, selected: ['2000'] });
});
