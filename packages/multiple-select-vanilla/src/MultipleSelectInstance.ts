/**
 * @author zhixin wen <wenzhixin2010@gmail.com>
 */
import { BLOCK_ROWS, CLUSTER_BLOCKS, defaultCssStyler, getDefaultOptions } from './constants.js';
import type { CachedOptionRow, CollectionData, HtmlStruct, OptGroupRowData, OptionDataObject, OptionRowData } from './models/interfaces.js';
import type { MultipleSelectLocale, MultipleSelectLocales } from './models/locale.interface.js';
import type { ClickedGroup, ClickedOption, CloseReason, MultipleSelectOption } from './models/multipleSelectOption.interface.js';
import { BindingEventService } from './services/binding-event.service.js';
import { VirtualScroll } from './services/virtual-scroll.js';
import type { HtmlElementPosition } from './utils/domUtils.js';
import {
  calculateAvailableSpace,
  classNameToList,
  convertItemRowToHtml,
  createDomElement,
  emptyElement,
  findParent,
  getComputedSize,
  getOffset,
  getSize,
  htmlDecode,
  insertAfter,
  toggleElement,
} from './utils/domUtils.js';
import { deepCopy, findByParam, removeDiacritics, removeUndefined, setDataKeys } from './utils/utils.js';

const OPTIONS_LIST_SELECTOR = '.ms-select-all, ul li[data-key]';
const OPTIONS_HIGHLIGHT_LIST_SELECTOR = '.ms-select-all.highlighted, ul li[data-key].highlighted';

function formatCssWidth(width: number | string): string {
  return typeof width === 'number' ? `${width}px` : width;
}

function isOptGroup(row: OptionRowData | OptGroupRowData): row is OptGroupRowData {
  return row.type === 'optgroup';
}

function selectionIconClass(checked: boolean, checkedIcon: 'check' | 'radio' = 'check', partialIcon?: 'partial-all' | 'partial-group') {
  return `ms-icon ms-icon-${checked ? checkedIcon : (partialIcon ?? 'uncheck')}`;
}

function checkboxIconContainer(input: HtmlStruct, iconClass: string, radio = false): HtmlStruct {
  return {
    tagName: 'div',
    props: { className: radio ? 'icon-checkbox-container radio' : 'icon-checkbox-container' },
    children: [input, { tagName: 'div', props: { className: iconClass } }],
  };
}

export class MultipleSelectInstance {
  protected _bindEventService: BindingEventService;
  protected _isOpen = false;
  protected isAllSelected = false;
  protected isPartiallyAllSelected = false;
  protected fromHtml = false;
  protected choiceElm!: HTMLButtonElement;
  protected selectClearElm?: HTMLDivElement | null;
  protected closeElm?: HTMLElement | null;
  protected clearSearchIconElm?: HTMLElement | null;
  protected filterText = '';
  protected updateData: any[] = [];
  protected data?: Array<OptionRowData | OptGroupRowData> = [];
  protected dataTotal?: any;
  protected dropElm?: HTMLDivElement;
  protected okButtonElm?: HTMLButtonElement;
  protected filterParentElm?: HTMLDivElement | null;
  protected lastFocusedItemKey = '';
  protected lastMouseOverPosition = '';
  protected ulElm?: HTMLUListElement | null;
  protected parentElm!: HTMLDivElement;
  protected labelElm?: HTMLLabelElement | null;
  protected selectAllParentElm?: HTMLDivElement | null;
  protected selectAllElm?: HTMLInputElement | null;
  protected searchInputElm?: HTMLInputElement | null;
  protected selectGroupElms?: NodeListOf<HTMLInputElement>;
  protected selectCheckboxElms?: NodeListOf<HTMLInputElement>;
  protected noResultsElm?: HTMLDivElement | null;
  protected options: MultipleSelectOption;
  protected selectAllName = '';
  protected selectGroupName = '';
  protected selectItemName = '';
  protected scrolledByMouse = false;
  protected openDelayTimer?: number;
  private openDelayResolve?: () => void;

  protected updateDataStart?: number;
  protected updateDataEnd?: number;
  protected virtualScroll?: VirtualScroll | null;
  protected _currentHighlightIndex = -1;
  protected _currentSelectedElm?: HTMLLIElement | HTMLDivElement;
  protected _isLazyLoaded = false;
  private lazyDataRequestId = 0;
  protected isMoveUpRecalcRequired = false;
  private originalParent: Node | null;
  private originalNextSibling: Node | null;
  private originalStyleAttribute: string | null;
  private decodedText = new WeakMap<OptionRowData | OptGroupRowData, { original: string; decoded: string }>();
  private normalizedFilterText = new WeakMap<OptionRowData | OptGroupRowData, { original: string; normalized: string }>();
  private rowCache = new WeakMap<OptionRowData, CachedOptionRow>();
  locales = {} as MultipleSelectLocales;

  get isRenderAsHtml() {
    return this.options.renderOptionLabelAsHtml || this.options.useSelectOptionLabelToHtml;
  }

  constructor(
    protected elm: HTMLInputElement | HTMLSelectElement | HTMLSpanElement,
    options?: Partial<Omit<MultipleSelectOption, 'onHardDestroy' | 'onAfterHardDestroy'>>,
  ) {
    this.originalParent = this.elm.parentNode;
    this.originalNextSibling = this.elm.nextSibling;
    this.originalStyleAttribute = typeof this.elm.getAttribute === 'function' ? this.elm.getAttribute('style') : null;
    this.options = { ...getDefaultOptions(), ...this.elm.dataset, ...options } as MultipleSelectOption;
    this._bindEventService = new BindingEventService({ distinctEvent: true });
  }

  init() {
    this.initLocale();
    this.initContainer();
    this.initializeDataAndSelection();
    this.initFilter();
    this.initDrop();
    this.initView();
    this.options.onAfterCreate();
  }

  /**
   * destroy the element, if a hard destroy is enabled then we'll also nullify it on the multipleSelect instance array.
   * When a soft destroy is called, we'll only remove it from the DOM but we'll keep all multipleSelect instances
   */
  destroy(hardDestroy = true) {
    if (this.elm && this.parentElm) {
      this.lazyDataRequestId++;
      this.options.onDestroy({ hardDestroy });
      if (hardDestroy) {
        this.options.onHardDestroy();
      }
      if (this.originalParent) {
        const nextSibling = this.originalNextSibling?.parentNode === this.originalParent ? this.originalNextSibling : null;
        this.originalParent.insertBefore(this.elm, nextSibling);
      }
      this.elm.classList.remove('ms-offscreen');
      if (this.originalStyleAttribute === null) {
        this.elm.removeAttribute('style');
      } else {
        this.elm.setAttribute('style', this.originalStyleAttribute);
      }
      window.clearTimeout(this.openDelayTimer);
      this.openDelayResolve?.();
      this.openDelayResolve = undefined;
      this._bindEventService.unbindAll();

      this.destroyVirtualScroll();
      this.decodedText = new WeakMap();
      this.rowCache = new WeakMap();
      this.dropElm?.remove();
      this.dropElm = undefined;
      this.parentElm.parentNode?.removeChild(this.parentElm);

      if (this.fromHtml) {
        delete this.options.data;
        this.fromHtml = false;
      }
      this.options.onAfterDestroy({ hardDestroy });

      // on a hard destroy, we will also nullify all variables & call event so that _multipleSelect can also nullify its own instance
      if (hardDestroy) {
        this.originalParent = null;
        this.originalNextSibling = null;
        this.originalStyleAttribute = null;
        this.options.onAfterHardDestroy?.();
        Object.keys(this.options).forEach(o => delete (this as any)[o]);
      }
    }
  }

  protected initLocale() {
    if (this.options.locale) {
      if (typeof this.options.locale === 'object') {
        this.options = { ...this.options, ...this.options.locale };
        return;
      }

      // Use locales from own options only, fallback to instance property
      const optionLocales = Object.prototype.hasOwnProperty.call(this.options, 'locales') ? this.options.locales : undefined;
      const locales = (optionLocales || this.locales || {}) as Record<string, MultipleSelectLocale>;
      const parts = this.options.locale.split(/-|_/);

      parts[0] = parts[0].toLowerCase();
      if (parts[1]) {
        parts[1] = parts[1].toUpperCase();
      }

      const localeKey = [this.options.locale, parts.join('-'), parts[0]].find(key => Object.prototype.hasOwnProperty.call(locales, key));
      if (!localeKey) {
        throw new Error(`[multiple-select-vanilla] invalid locales "${this.options.locale}", make sure to import it before using it`);
      }
      this.options = { ...this.options, ...locales[localeKey] };
    }
  }

  protected initContainer() {
    const name = this.elm.getAttribute('name') || this.options.name || '';

    if (this.options.classes) {
      this.elm.classList.add(this.options.classes);
    }
    if (this.options.classPrefix) {
      this.elm.classList.add(this.options.classPrefix);

      if (this.options.size) {
        this.elm.classList.add(`${this.options.classPrefix}-${this.options.size}`);
      }
    }

    // hide select element
    this.elm.style.display = 'none';

    // label element
    this.labelElm = this.elm.closest('label');
    if (!this.labelElm && this.elm.id) {
      this.labelElm = createDomElement('label', { htmlFor: this.elm.id });
    }
    if (this.labelElm?.querySelector('input')) {
      this.labelElm = null;
    }

    // single or multiple
    if (this.options.single === undefined) {
      this.options.single = !(this.elm as HTMLSelectElement).multiple;
    }

    // restore class and title from select element
    this.parentElm = createDomElement('div', {
      className: classNameToList(`ms-parent ${this.elm.className || ''} ${this.options.classes}`).join(' '),
      dataset: { test: 'sel' },
    });

    if (this.options.darkMode) {
      this.parentElm.classList.add('ms-dark-mode');
    }

    // add tooltip title only when provided
    const parentTitle = this.elm.getAttribute('title') || '';
    if (parentTitle) {
      this.parentElm.title = parentTitle;
    }

    // add placeholder to choice button
    this.options.placeholder = this.options.placeholder || this.elm.getAttribute('placeholder') || '';

    this.choiceElm = createDomElement('button', { className: 'ms-choice', type: 'button' }, this.parentElm);

    if (this.options.labelId) {
      this.choiceElm.id = this.options.labelId;
      this.choiceElm.setAttribute('aria-labelledby', this.options.labelId);
    }

    if (this.options.tabIndex !== undefined) {
      this.choiceElm.tabIndex = this.options.tabIndex;
    }

    this.choiceElm.appendChild(createDomElement('span', { className: 'ms-placeholder', textContent: this.options.placeholder }));

    if (this.options.showClear) {
      this.selectClearElm = createDomElement('div', { className: 'ms-icon ms-icon-close' });
      this.selectClearElm.style.display = 'none'; // don't show unless filled
      this.choiceElm.appendChild(this.selectClearElm);
    }

    this.choiceElm.appendChild(createDomElement('div', { className: 'ms-icon ms-icon-caret' }));

    // default position is bottom
    this.dropElm = createDomElement('div', { className: `ms-drop ${this.options.position}`, ariaExpanded: 'false' }, this.parentElm);

    if (this.options.darkMode) {
      this.dropElm.classList.add('ms-dark-mode');
    }

    // add data-name attribute when name option is defined
    if (name) {
      this.dropElm.dataset.name = name;
    }

    // add [data-test="name"] attribute to both ms-parent & ms-drop
    const dataTest = this.elm.getAttribute('data-test') || this.options.dataTest;
    if (dataTest) {
      this.parentElm.dataset.test = dataTest;
      this.dropElm.dataset.test = dataTest;
    }

    this.closeElm = this.choiceElm.querySelector('.ms-icon-close');

    const { minWidth, maxWidth, width, dropWidth } = this.options;
    const dropWidths = [
      ['minWidth', minWidth],
      ['maxWidth', maxWidth],
      ['width', width],
      ['width', dropWidth],
    ] as const;
    for (const [styleProp, value] of dropWidths) {
      if (value) {
        this.dropElm.style[styleProp] = formatCssWidth(value);
      }
    }

    insertAfter(this.elm, this.parentElm);

    if ((this.elm as HTMLSelectElement).disabled) {
      this.disable();
    }

    this.selectAllName = `selectAll${name}`;
    this.selectGroupName = `selectGroup${name}`;
    this.selectItemName = `selectItem${name}`;

    if (!this.options.keepOpen) {
      this._bindEventService.unbindAll('body-click');
      this._bindEventService.bind(
        document.body,
        'click',
        ((e: MouseEvent & { target: HTMLElement }) => {
          if (!this._isOpen) {
            return;
          }
          const eventTarget = this.getEventTarget(e);
          if (eventTarget === this.choiceElm || findParent(eventTarget, '.ms-choice') === this.choiceElm) {
            return;
          }

          const fpDropElm = findParent(eventTarget, '.ms-drop');
          if (eventTarget === this.dropElm || (fpDropElm !== this.dropElm && eventTarget !== this.elm)) {
            this.close('body.click');
          }
        }) as EventListener,
        undefined,
        'body-click',
      );
    }
  }

  protected initData() {
    this.decodedText = new WeakMap();
    this.rowCache = new WeakMap();
    const data: Array<OptionRowData> = [];

    if (this.options.data) {
      if (Array.isArray(this.options.data)) {
        this.data = this.options.data.map((it: any) => {
          if (typeof it === 'string' || typeof it === 'number' || typeof it === 'boolean') {
            return {
              text: it,
              value: it,
            };
          }
          return it;
        });
      } else if (typeof this.options.data === 'object') {
        for (const [value, text] of Object.entries(this.options.data as OptionDataObject)) {
          data.push({
            value,
            text: `${text}`,
          });
        }
        this.data = data;
      }
    } else {
      this.elm.childNodes.forEach(elm => {
        const row = this.initRow(elm as HTMLOptionElement);
        if (row) {
          data.push(row as OptionRowData);
        }
      });

      this.options.data = data;
      this.data = data;
      this.fromHtml = true;
    }

    // user might pre-filter its data prior to rendering the list
    if (this.data && this.options.preFilter) {
      this.data = this.data.filter(this.options.preFilter);
    }

    // user might pre-sort its data prior to rendering the list
    if (this.data && this.options.preSort) {
      this.data = this.data.sort(this.options.preSort);
    }

    this.dataTotal = setDataKeys(this.data || []);
  }

  private initializeDataAndSelection() {
    this.initData();
    this.initSelected(true);
  }

  protected initRow(elm: HTMLOptionElement, groupDisabled?: boolean) {
    const row = {} as OptionRowData | OptGroupRowData;
    if (elm.tagName?.toLowerCase() === 'option') {
      row.type = 'option';
      (row as OptionRowData).text = this.options.textTemplate(elm);
      row.value = elm.value;
      row.visible = true;
      row.selected = !!elm.selected;
      row.disabled = groupDisabled || elm.disabled;
      row.classes = elm.getAttribute('class') || '';
      row.title = elm.getAttribute('title') || '';

      if (elm.dataset.value) {
        row._value = elm.dataset.value; // value for object
      }
      if (Object.keys(elm.dataset).length) {
        row._data = elm.dataset;

        if (row._data.divider) {
          row.divider = row._data.divider;
        }
      }

      return row;
    }

    if (elm.tagName?.toLowerCase() === 'optgroup') {
      row.type = 'optgroup';
      (row as OptGroupRowData).label = this.options.labelTemplate(elm);
      row.visible = true;
      row.selected = !!elm.selected;
      row.disabled = elm.disabled;
      (row as OptGroupRowData).children = [];
      if (Object.keys(elm.dataset).length) {
        row._data = elm.dataset;
      }

      elm.childNodes.forEach(childNode => {
        (row as OptGroupRowData).children.push(this.initRow(childNode as HTMLOptionElement, row.disabled) as OptionRowData);
      });

      return row;
    }

    return null;
  }

  protected initDrop() {
    this.initList(!this.options.lazyData);
    this.update(true);

    if (this.options.isOpen) {
      this.open(0);
    }

    if (this.options.openOnHover && this.parentElm) {
      this._bindEventService.bind(this.parentElm, 'mouseover', () => this.open(null));
      this._bindEventService.bind(this.parentElm, 'mouseout', () => this.close('hover.mouseout'));
    }
  }

  protected initFilter() {
    this.filterText = '';

    if (this.options.filter || !this.options.filterByDataLength) {
      return;
    }

    let length = 0;
    for (const option of this.data || []) {
      if ((option as OptGroupRowData).type === 'optgroup') {
        length += (option as OptGroupRowData).children.length;
      } else {
        length += 1;
      }
    }
    this.options.filter = length > this.options.filterByDataLength;
  }

  /**
   * initialize the select list, the boolean argument is to determine whether to render the filter and select all elements,
   * which is disabled when using the lazyData option, otherwise this argument is set to true by default.
   * @param renderFilterAndSearchAll - whether to render the filter and select all elements
   */
  protected initList(renderFilterAndSearchAll = true) {
    if (renderFilterAndSearchAll) {
      if (this.options.filter) {
        this.filterParentElm = createDomElement('div', { className: 'ms-search' }, this.dropElm);
        this.filterParentElm.appendChild(
          createDomElement('input', {
            autocomplete: 'off',
            autocapitalize: 'off',
            spellcheck: false,
            type: 'text',
            placeholder: this.options.filterPlaceholder || '🔎︎',
          }),
        );

        if (this.options.showSearchClear) {
          this.filterParentElm.appendChild(createDomElement('span', { className: 'ms-icon ms-icon-close' }));
        }
      }

      if (this.options.selectAll && !this.options.single) {
        const selectName = this.elm.getAttribute('name') || this.options.name || '';
        this.selectAllParentElm = createDomElement('div', { className: 'ms-select-all', dataset: { key: 'select_all' } });
        const saLabelElm = document.createElement('label');
        const saIconContainerElm = createDomElement('div', { className: 'icon-checkbox-container' }, saLabelElm);
        createDomElement(
          'input',
          {
            type: 'checkbox',
            ariaChecked: String(this.isAllSelected),
            checked: this.isAllSelected,
            dataset: { name: `selectAll${selectName}` },
          },
          saIconContainerElm,
        );
        createDomElement('div', { className: this.selectAllIconClass }, saIconContainerElm);

        saLabelElm.appendChild(createDomElement('span', { textContent: this.formatSelectAll() }));
        this.selectAllParentElm.appendChild(saLabelElm);
        this.dropElm?.appendChild(this.selectAllParentElm);
      }
    }

    this.ulElm = createDomElement('ul', {
      className: 'ms-list',
      role: 'listbox',
      ariaExpanded: 'false',
      ariaMultiSelectable: String(!this.options.single),
    });
    this.dropElm?.appendChild(this.ulElm);

    if (renderFilterAndSearchAll && this.options.showOkButton && !this.options.single) {
      this.okButtonElm = createDomElement(
        'button',
        { className: 'ms-ok-button', type: 'button', textContent: this.formatOkButton() },
        this.dropElm,
      );
    }
    this.initListItems();
  }

  protected initListItems(rebindControls = true): HtmlStruct[] {
    let offset = 0;
    const rows = this.getListRows();

    if (this.options.selectAll && !this.options.single) {
      offset = -1;
    }

    if (this.options.virtualScroll && rows.length > BLOCK_ROWS * CLUSTER_BLOCKS) {
      const dropVisible = this.dropElm && this.dropElm?.style.display !== 'none';
      if (!dropVisible && this.dropElm) {
        this.dropElm.style.left = '-10000';
        this.dropElm.style.display = 'block';
        this.dropElm.ariaExpanded = 'true';
      }

      const updateDataOffset = () => {
        if (this.virtualScroll) {
          this._currentHighlightIndex = 0;
          this.updateDataStart = this.virtualScroll.dataStart + offset;
          this.updateDataEnd = this.virtualScroll.dataEnd;

          if (this.updateDataStart < 0) {
            this.updateDataStart = 0;
            this._currentHighlightIndex = 0;
          }
          const dataLn = this.updateData.length;
          if (this.updateDataEnd > dataLn) {
            this.updateDataEnd = dataLn;
          }

          if (this.ulElm) {
            if (this.isMoveUpRecalcRequired) {
              this.recalculateArrowMove('up');
            } else if (this.virtualScroll.dataStart > this.updateDataStart) {
              this.recalculateArrowMove('down');
            }
          }
        }
      };

      if (this.ulElm) {
        if (!this.virtualScroll) {
          this.virtualScroll = new VirtualScroll({
            rows,
            scrollEl: this.ulElm,
            contentEl: this.ulElm,
            sanitizer: this.options.sanitizer,
            callback: () => {
              updateDataOffset();
              this.events(false);
            },
          });
        } else {
          this.virtualScroll.reset(rows);
        }
      }
      updateDataOffset();

      if (!dropVisible && this.dropElm) {
        this.dropElm.style.left = '0';
        this.dropElm.style.display = 'none';
        this.dropElm.ariaExpanded = 'false';
      }
    } else {
      this.destroyVirtualScroll();
      if (this.ulElm) {
        emptyElement(this.ulElm);
        rows.forEach(itemRow => this.ulElm!.appendChild(convertItemRowToHtml(itemRow)));
      }
      this.updateDataStart = 0;
      this.updateDataEnd = this.updateData.length;
    }

    this.events(rebindControls);

    return rows;
  }

  private destroyVirtualScroll() {
    this.virtualScroll?.destroy();
    this.virtualScroll = null;
  }

  protected getEventTarget(e: Event & { target: HTMLElement }): HTMLElement {
    try {
      return (e.composedPath?.()[0] || (e as any).path?.[0] || e.target) as HTMLElement;
    } catch {
      return e.target as HTMLElement;
    }
  }

  protected getListRows(): HtmlStruct[] {
    const rows: HtmlStruct[] = [];
    this.updateData = [];
    this.data?.forEach(dataRow => {
      for (const row of this.initListItem(dataRow)) {
        rows.push(row);
      }
    });

    // when infinite scroll is enabled, we'll add an empty <li> element (that will never be clickable)
    // so that scrolling to the last valid item will NOT automatically scroll back to the top of the list.
    // However scrolling by 1 more item (the last invisible item) will at that time trigger the scroll back to the top of the list
    if (this.options.infiniteScroll) {
      rows.push({
        tagName: 'li',
        props: { className: 'ms-infinite-option', role: 'option' },
      });
    }

    // add a "No Results" option that is hidden by default
    rows.push({ tagName: 'li', props: { className: 'ms-no-results', textContent: this.formatNoMatchesFound() } });

    return rows;
  }

  protected initListItem(dataRow: OptionRowData | OptGroupRowData, level = 0): HtmlStruct[] {
    const title = dataRow?.title || '';
    const multiple = this.options.multiple ? 'multiple' : '';
    const type = this.options.single ? 'radio' : 'checkbox';
    const isChecked = !!dataRow?.selected;
    const isSingleWithoutRadioIcon = this.options.single && !this.options.singleRadio;
    let classes = '';

    if (!dataRow?.visible) {
      return [];
    }

    this.updateData.push(dataRow);

    // Reuse ordinary text rows while preserving custom styling and sanitizer callback calls.
    const isCacheable =
      dataRow.type !== 'optgroup' && !dataRow.divider && !this.isRenderAsHtml && this.options.cssStyler === defaultCssStyler;
    const optionRow = dataRow as OptionRowData;
    const cached = isCacheable ? this.rowCache.get(optionRow) : undefined;
    if (cached && this.isCachedOptionRowCurrent(optionRow, level, title, cached)) {
      return cached.rows;
    }

    if (isSingleWithoutRadioIcon) {
      classes = 'hide-radio ';
    }

    if (dataRow.selected) {
      classes += 'selected ';
    }

    if (dataRow.type === 'optgroup') {
      // - group option row -
      const htmlBlocks: HtmlStruct[] = [];

      let itemOrGroupBlock: HtmlStruct;
      if (this.options.hideOptgroupCheckboxes || this.options.single) {
        itemOrGroupBlock = { tagName: 'span', props: { dataset: { name: this.selectGroupName, key: dataRow._key } } };
      } else {
        const inputCheckboxStruct: HtmlStruct = {
          tagName: 'input',
          props: {
            type: 'checkbox',
            dataset: { name: this.selectGroupName, key: dataRow._key },
            checked: isChecked,
            disabled: dataRow.disabled,
          },
        };

        const hasPartialGroupSelected = (dataRow as OptGroupRowData).children.some(child => child?.selected);
        itemOrGroupBlock = checkboxIconContainer(
          inputCheckboxStruct,
          selectionIconClass(isChecked, 'check', hasPartialGroupSelected ? 'partial-group' : undefined),
        );
      }

      if (!classes.includes('hide-radio') && (this.options.hideOptgroupCheckboxes || this.options.single)) {
        classes += 'hide-radio ';
      }

      const spanLabelBlock: HtmlStruct = { tagName: 'span', props: {} };
      this.applyAsTextOrHtmlWhenEnabled(spanLabelBlock.props, (dataRow as OptGroupRowData).label, dataRow);
      const liBlock: HtmlStruct = {
        tagName: 'li',
        props: {
          className: classNameToList(`group${this.options.single || dataRow.disabled ? ' disabled' : ''} ${classes}`).join(' '),
          role: 'option',
          ariaSelected: String(isChecked),
          dataset: { key: dataRow._key },
        },
        children: [
          {
            tagName: 'label',
            props: { className: classNameToList(`optgroup${this.options.single || dataRow.disabled ? ' disabled' : ''}`).join(' ') },
            children: [itemOrGroupBlock, spanLabelBlock],
          },
        ],
      };

      const customStyleRules = this.options.cssStyler(dataRow);
      if (customStyleRules) {
        liBlock.props.style = customStyleRules;
      }
      htmlBlocks.push(liBlock);

      (dataRow as OptGroupRowData).children.forEach(child => {
        for (const childBlock of this.initListItem(child, 1)) {
          htmlBlocks.push(childBlock);
        }
      });

      return htmlBlocks;
    }

    // - regular row -
    classes += dataRow.classes || '';

    if (level && this.options.single) {
      classes += `option-level-${level} `;
    }

    if (dataRow.divider) {
      return [{ tagName: 'li', props: { className: 'option-divider' } } as HtmlStruct];
    }

    let liClasses = multiple || classes ? (multiple + classes).trim() : '';
    if (dataRow.disabled) {
      liClasses += ' disabled';
    }
    const labelClasses = `${dataRow.disabled ? 'disabled' : ''}`;
    const spanLabelBlock: HtmlStruct = { tagName: 'span', props: {} };
    this.applyAsTextOrHtmlWhenEnabled(spanLabelBlock.props, (dataRow as OptionRowData).text, dataRow);
    const inputBlock: HtmlStruct = {
      tagName: 'input',
      props: {
        type,
        value: encodeURI(dataRow.value as string),
        dataset: { key: dataRow._key, name: this.selectItemName },
        checked: isChecked,
        disabled: !!dataRow.disabled,
      },
    };

    if (dataRow.selected) {
      inputBlock.attrs = { checked: 'checked' };
    }

    const liBlock: HtmlStruct = {
      tagName: 'li',
      props: {
        role: 'option',
        title,
        ariaSelected: String(isChecked),
        dataset: { key: dataRow._key },
      },
      children: [
        {
          tagName: 'label',
          props: { className: labelClasses },
          children: [
            // add icon container when showing radio OR using multiple select
            isSingleWithoutRadioIcon
              ? inputBlock
              : checkboxIconContainer(inputBlock, selectionIconClass(isChecked, type === 'radio' ? 'radio' : 'check'), type === 'radio'),
            spanLabelBlock,
          ],
        },
      ],
    };

    if (liClasses) {
      liBlock.props.className = liClasses;
    }

    const customStyleRules = this.options.cssStyler(dataRow);
    if (customStyleRules) {
      liBlock.props.style = customStyleRules;
    }

    const rows = [liBlock];
    if (isCacheable) {
      this.rowCache.set(optionRow, {
        text: optionRow.text,
        value: optionRow.value,
        key: optionRow._key,
        title,
        classes: optionRow.classes,
        disabled: optionRow.disabled,
        selected: optionRow.selected,
        level,
        single: this.options.single,
        singleRadio: this.options.singleRadio,
        multiple: this.options.multiple,
        selectItemName: this.selectItemName,
        rows,
      });
    }
    return rows;
  }

  private isCachedOptionRowCurrent(row: OptionRowData, level: number, title: string, cached: CachedOptionRow) {
    return (
      cached.text === row.text &&
      cached.value === row.value &&
      cached.key === row._key &&
      cached.title === title &&
      cached.classes === row.classes &&
      cached.disabled === row.disabled &&
      cached.selected === row.selected &&
      cached.level === level &&
      cached.single === this.options.single &&
      cached.singleRadio === this.options.singleRadio &&
      cached.multiple === this.options.multiple &&
      cached.selectItemName === this.selectItemName
    );
  }

  protected initSelected(ignoreTrigger = false) {
    const eventCalled = this.recalculateSelectedState();
    if (!ignoreTrigger) {
      this.triggerSelectedStateChange(eventCalled);
    }
  }

  private recalculateSelectedState(): 'onCheckAll' | 'onUncheckAll' | '' {
    let selectedTotal = 0;
    let selectedRows = 0;
    let eligibleRows = 0;

    for (const row of this.data || []) {
      if (isOptGroup(row)) {
        let selectedCount = 0;
        let eligibleCount = 0;
        for (const child of row.children) {
          if (child && !child.disabled && child.visible) {
            selectedCount += child.selected ? 1 : 0;
            eligibleCount += !child.divider ? 1 : 0;
          }
        }

        if (row.children.length) {
          row.selected = !this.options.single && selectedCount && selectedCount === eligibleCount;
        }
        selectedTotal += selectedCount;
      } else {
        selectedTotal += row.selected && !row.disabled && row.visible ? 1 : 0;
      }
      if (!row.disabled && row.visible) {
        selectedRows += row.selected ? 1 : 0;
        eligibleRows += !row.divider ? 1 : 0;
      }
    }

    this.isAllSelected = eligibleRows > 0 && selectedRows === eligibleRows;
    this.isPartiallyAllSelected = !this.isAllSelected && selectedTotal > 0;

    if (this.isAllSelected) {
      return 'onCheckAll';
    }
    return selectedTotal === 0 ? 'onUncheckAll' : '';
  }

  private triggerSelectedStateChange(eventCalled: 'onCheckAll' | 'onUncheckAll' | '') {
    if (eventCalled) {
      this.options[eventCalled]();
      this.handleOnChange(eventCalled);
    }
  }

  protected initView() {
    let computedWidth: number | string;

    if (window.getComputedStyle) {
      computedWidth = window.getComputedStyle(this.elm).width;
      if (computedWidth === 'auto') {
        computedWidth = getSize(this.dropElm, 'outer', 'width') + 20;
      }
    } else {
      computedWidth = getSize(this.elm, 'outer', 'width') + 20;
    }

    const width = this.options.width || computedWidth;
    // Unitless data-width values set the control width and leave the dropdown free to size to its content.
    const parentWidth = typeof width === 'string' && /^\d*\.?\d+$/.test(width.trim()) ? Number(width) : width;
    this.parentElm.style.width = formatCssWidth(parentWidth);
    this.elm.classList.add('ms-offscreen');
  }

  protected events(rebindControls = true) {
    this._bindEventService.unbindAll(['input-checkbox-list', 'group-checkbox-list']);
    this.selectGroupElms = this.dropElm?.querySelectorAll<HTMLInputElement>(
      `input[data-name="${this.selectGroupName}"],span[data-name="${this.selectGroupName}"]`,
    );
    this.selectCheckboxElms = this.dropElm?.querySelectorAll<HTMLInputElement>(`input[data-name="${this.selectItemName}"]:enabled`);
    this.noResultsElm = this.dropElm?.querySelector<HTMLDivElement>('.ms-no-results');

    if (rebindControls) {
      this._bindEventService.unbindAll([
        'ok-button',
        'search-input',
        'select-all-checkbox',
        'hover-highlight',
        'arrow-highlight',
        'option-list-scroll',
      ]);
      this.clearSearchIconElm = this.filterParentElm?.querySelector('.ms-icon-close');
      this.searchInputElm = this.dropElm?.querySelector<HTMLInputElement>('.ms-search input');
      this.selectAllElm = this.dropElm?.querySelector<HTMLInputElement>(`input[data-name="${this.selectAllName}"]`);

      const toggleOpen = (e: MouseEvent & { target: HTMLElement }) => {
        e.preventDefault();
        if (this.getEventTarget(e).classList.contains('ms-icon-close')) {
          return;
        }
        this.options.isOpen ? this.close('toggle.close') : this.open();
      };

      if (this.labelElm) {
        this._bindEventService.bind(this.labelElm, 'click', ((e: MouseEvent & { target: HTMLElement }) => {
          if (this.getEventTarget(e).nodeName.toLowerCase() !== 'label') {
            return;
          }
          toggleOpen(e);
          if (!this.options.filter || !this.options.isOpen) {
            this.focus();
          }
          e.stopPropagation(); // Causes lost focus otherwise
        }) as EventListener);
      }

      this._bindEventService.bind(this.choiceElm, 'click', toggleOpen as EventListener);
      this._bindEventService.bind(this.parentElm, 'keydown', ((e: KeyboardEvent) => {
        if (e.code === 'Escape' && !this.dropElm?.contains(e.target as Node)) {
          this.handleEscapeKey();
        }
      }) as EventListener);
      if (this.options.onFocus) {
        this._bindEventService.bind(this.choiceElm, 'focus', this.options.onFocus as EventListener);
      }
      if (this.options.onBlur) {
        this._bindEventService.bind(this.choiceElm, 'blur', this.options.onBlur as EventListener);
      }

      if (this.closeElm) {
        this._bindEventService.bind(this.closeElm, 'click', ((e: MouseEvent) => {
          e.preventDefault();
          this._checkAll(false, true);
          this.updateSelection();
          this.options.onClear();
        }) as EventListener);
      }

      if (this.clearSearchIconElm) {
        this._bindEventService.bind(this.clearSearchIconElm, 'click', ((e: MouseEvent) => {
          e.preventDefault();
          if (this.searchInputElm) {
            this.searchInputElm.value = '';
            this.searchInputElm.focus();
          }
          // move highlight back to top of the list
          this._currentHighlightIndex = -1;
          this.moveHighlightDown();
          this.filter();
          this.options.onFilterClear();
        }) as EventListener);
      }

      if (this.searchInputElm) {
        this._bindEventService.bind(
          this.searchInputElm,
          'keydown',
          ((e: KeyboardEvent) => {
            // Ensure shift-tab causes lost focus from filter as with clicking away
            if (e.code === 'Tab' && e.shiftKey) {
              this.close('key.shift+tab');
            }
          }) as EventListener,
          undefined,
          'search-input',
        );

        this._bindEventService.bind(
          this.searchInputElm,
          'keyup',
          ((e: KeyboardEvent) => {
            // enter or space
            // Avoid selecting/deselecting if no choices made
            if (this.options.filterAcceptOnEnter && ['Enter', 'Space'].includes(e.code) && this.searchInputElm?.value) {
              if (this.options.single) {
                const visibleLiElms: HTMLInputElement[] = [];
                this.selectCheckboxElms?.forEach(selectedElm => {
                  if (selectedElm.closest('li')?.style.display !== 'none') {
                    visibleLiElms.push(selectedElm);
                  }
                });
                if (visibleLiElms.length && visibleLiElms[0].hasAttribute('data-name')) {
                  const option = findByParam(this.data, '_key', visibleLiElms[0].dataset.key);
                  if (option && !option.selected) {
                    this._check(option, true);
                  }
                }
              } else {
                this.selectAllElm?.click();
              }
              this.close(`key.${e.code.toLowerCase() as 'enter' | 'space'}`);
              this.focus();
              return;
            }
            this.filter();
          }) as EventListener,
          undefined,
          'search-input',
        );
      }

      if (this.selectAllElm) {
        this._bindEventService.bind(
          this.selectAllElm,
          'click',
          ((e: MouseEvent & { currentTarget: HTMLInputElement }) => this._checkAll(e.currentTarget?.checked)) as EventListener,
          undefined,
          'select-all-checkbox',
        );
      }

      if (this.okButtonElm) {
        this._bindEventService.bind(
          this.okButtonElm,
          'click',
          ((e: MouseEvent & { target: HTMLElement }) => {
            toggleOpen(e);
            e.stopPropagation(); // Causes lost focus otherwise
          }) as EventListener,
          undefined,
          'ok-button',
        );
      }
    }

    if (this.selectGroupElms) {
      this._bindEventService.bind(
        this.selectGroupElms,
        'click',
        ((e: MouseEvent & { currentTarget: HTMLInputElement }) => {
          const selectElm = e.currentTarget;
          const checked = selectElm.checked;
          const group = findByParam(this.data, '_key', selectElm.dataset.key);

          this._checkGroup(group, checked);
          this.options.onOptgroupClick(
            removeUndefined({
              label: group.label,
              selected: !!group.selected,
              data: group._data,
              children: group.children
                .filter((c: any) => c)
                .map((child: any) => {
                  return removeUndefined({
                    label: child.text,
                    value: child.value,
                    selected: child.selected,
                    disabled: child.disabled,
                    data: child._data,
                  });
                }),
            }),
          );
          this.handleOnChange('onOptgroupClick', {
            label: group.label,
            selected: !!group.selected,
            type: group.type as 'optgroup',
          });
        }) as EventListener,
        undefined,
        'group-checkbox-list',
      );
    }

    if (this.selectCheckboxElms) {
      this._bindEventService.bind(
        this.selectCheckboxElms,
        'click',
        ((e: MouseEvent & { currentTarget: HTMLInputElement }) => {
          const selectElm = e.currentTarget;
          const checked = selectElm.checked;
          const option = findByParam(this.data, '_key', selectElm.dataset.key);
          const previousSelected = option.selected;
          const close = () => {
            if (this.options.single && this.options.isOpen && !this.options.keepOpen) {
              this.close('selection');
            }
          };

          if (this.options.onBeforeClick(option) === false) {
            option.selected = previousSelected;
            this.updateSelected();
            close();
            return;
          }

          this._check(option, checked);
          this.options.onClick(
            removeUndefined({
              label: option.text,
              value: option.value,
              selected: option.selected,
              data: option._data,
            }),
          );
          this.handleOnChange('onClick', {
            label: option.text,
            value: option.value,
            selected: option.selected,
            type: option.type as 'option',
          });

          close();
        }) as EventListener,
        undefined,
        'input-checkbox-list',
      );
    }

    if (this.lastFocusedItemKey && this.dropElm) {
      // if we previously had an item focused and the VirtualScroll recreates the list, we need to refocus on last item by its input data-key
      const input = this.dropElm.querySelector<HTMLInputElement>(`li[data-key=${this.lastFocusedItemKey}]`);
      input?.focus();
    }

    if (rebindControls) {
      if (this.options.navigationHighlight && this.dropElm) {
        // when hovering an select option, we will also change the highlight to that option
        this._bindEventService.bind(
          this.dropElm,
          'mouseover',
          ((e: MouseEvent & { target: HTMLDivElement | HTMLLIElement }) => {
            const target = this.getEventTarget(e);
            const liElm = (target.closest('.ms-select-all') || target.closest('li')) as HTMLLIElement;

            if (this.dropElm?.contains(liElm) && this.lastMouseOverPosition !== `${e.clientX}:${e.clientY}`) {
              const optionElms = this.dropElm?.querySelectorAll<HTMLLIElement>(OPTIONS_LIST_SELECTOR) || [];
              const newIdx = Array.from(optionElms).findIndex(el => el.dataset.key === liElm.dataset.key);
              if (this._currentHighlightIndex !== newIdx && !liElm.classList.contains('disabled')) {
                this._currentSelectedElm = liElm;
                this._currentHighlightIndex = newIdx;
                this.changeCurrentOptionHighlight(liElm);
              }
            }
            this.lastMouseOverPosition = `${e.clientX}:${e.clientY}`;
          }) as EventListener,
          undefined,
          'hover-highlight',
        );

        // add keydown event listeners to watch for up/down arrows and focus on previous/next item
        // we will ignore divider and if key pressed is the Enter/Space key then we'll instead select/deselect input checkbox
        this._bindEventService.bind(
          this.dropElm,
          'keydown',
          ((e: KeyboardEvent & { target: HTMLDivElement | HTMLLIElement }) => {
            switch (e.key) {
              case 'ArrowUp':
                e.preventDefault();
                this.moveHighlightUp();
                break;
              case 'ArrowDown':
                e.preventDefault();
                this.moveHighlightDown();
                break;
              case 'Escape':
                this.handleEscapeKey();
                break;
              case 'Enter':
              case ' ': {
                // if we're focused on the OK button then don't execute following block
                if (document.activeElement !== this.okButtonElm) {
                  const liElm = this.getEventTarget(e).closest('.ms-select-all') || this.getEventTarget(e).closest('li');
                  if ((e.key === ' ' && this.options.filter) || (this.options.filterAcceptOnEnter && !liElm)) {
                    return;
                  }
                  e.preventDefault();
                  this._currentSelectedElm?.querySelector('input')?.click();

                  // on single select, we should focus directly
                  if (this.options.single) {
                    this.choiceElm.focus();
                    this.lastFocusedItemKey = this.choiceElm?.dataset.key || '';
                  }
                }
                break;
              }
              case 'Tab': {
                // when clicking "Tab" and we're using a multiple select and we're not focusing on "OK" button yet, we'll do focus to it.
                // otherwise we'll call the `onBlur` callback and/or `closeOnTab` is enabled we'll do that too.
                e.preventDefault();

                // when using multiple select with "OK" button
                const isMultiple = !this.options.single && this.options.showOkButton;
                if (isMultiple && e.shiftKey && document.activeElement === this.okButtonElm) {
                  this.focusSelectAllOrList();
                  this.highlightCurrentOption();
                  this.filterParentElm?.querySelector('input')?.focus();
                } else if (isMultiple && !e.shiftKey && document.activeElement !== this.okButtonElm) {
                  this.changeCurrentOptionHighlight();
                  this.okButtonElm?.focus();
                } else {
                  this.options.onBlur(e);
                  if (this.options.isOpen && this.options.closeOnTab) {
                    this.close('blur');
                  }
                }

                break;
              }
            }
          }) as EventListener,
          undefined,
          'arrow-highlight',
        );
      }

      if (this.ulElm && this.options.infiniteScroll) {
        this._bindEventService.bind(
          this.ulElm,
          'scroll',
          this.infiniteScrollHandler.bind(this) as EventListener,
          undefined,
          'option-list-scroll',
        );
      }
    }
  }

  protected handleOnChange(eventName: string, item?: ClickedGroup | ClickedOption) {
    const selection =
      this.getSelects === DEFAULT_GET_SELECTS
        ? this.getSelectedValuesAndLabels()
        : { labels: this.getSelects('text'), values: this.getSelects('value') };
    this.options.onChange({
      eventName,
      item,
      selection,
    });
  }

  protected handleEscapeKey() {
    if (!this.options.keepOpen) {
      this.close('key.escape');
      this.choiceElm.focus();
    }
  }

  /**
   * Checks if user reached the end of the list through mouse scrolling and/or arrow down,
   * then scroll back to the top whenever that happens.
   */
  protected infiniteScrollHandler(e: (MouseEvent & { target: HTMLElement }) | null, idx?: number, fullCount?: number) {
    let needHighlightRecalc = false;

    if (e && this.getEventTarget(e) && this.ulElm && this.scrolledByMouse) {
      const scrollPos = this.getEventTarget(e).scrollTop + this.getEventTarget(e).clientHeight;
      if (scrollPos === this.ulElm.scrollHeight) {
        needHighlightRecalc = true;
      }
    } else if (idx !== undefined && idx + 1 === fullCount) {
      needHighlightRecalc = true;
    }

    if (needHighlightRecalc && this.ulElm) {
      if (this.virtualScroll) {
        this.initListItems(false);
      } else {
        this.ulElm.scrollTop = 0;
      }
      this._currentHighlightIndex = 0;
      this.highlightCurrentOption();
    }
  }

  /**
   * Open the drop method, user could optionally provide a delay in ms to open the drop.
   * The default delay is 0ms (which is 1 CPU cycle) when nothing is provided, to avoid a delay we can pass `-1` or `null`
   * @param {number} [openDelay=0] - provide an optional delay, defaults to 0
   */
  open(openDelay: number | null = 0): Promise<void> {
    return new Promise(resolve => {
      if (openDelay !== null && openDelay >= 0) {
        // eslint-disable-next-line prefer-const
        window.clearTimeout(this.openDelayTimer);
        this.openDelayResolve?.();
        this.openDelayResolve = resolve;
        this.openDelayTimer = window.setTimeout(() => {
          this.openDelayResolve = undefined;
          this.openDrop();
          resolve();
        }, openDelay);
      } else {
        this.openDrop();
        resolve();
      }
    });
  }

  protected openDrop() {
    if (!this.dropElm || this.choiceElm?.classList.contains('disabled')) {
      return;
    }
    this.options.onBeforeOpen();

    // optionally load data in a lazy way with a Promise but only after user opens the dropdown
    let isLazyProcess = false;
    let isLazyPending = false;
    if (this.options.lazyData && !this._isLazyLoaded) {
      isLazyProcess = true;
      isLazyPending = true;
      const requestId = ++this.lazyDataRequestId;
      this.dropElm?.querySelector('ul.ms-list')?.remove();
      this.options.lazyData(
        // resolve callback
        data => {
          if (requestId !== this.lazyDataRequestId) {
            return;
          }
          isLazyPending = false;
          // when data is ready, remove spinner & update dropdown and selection
          this._isLazyLoaded = true;
          this.dropElm?.querySelector('.ms-loading')?.remove();
          this.setData(data, true);
        },
        // reject callback
        (errorText?: string) => {
          if (requestId !== this.lazyDataRequestId) {
            return;
          }
          isLazyPending = false;
          // on reject, remove spinner and show error message & icon
          this.dropElm?.querySelector('.ms-loading')?.remove();
          this.dropElm?.querySelector('.ms-lazy-failed')?.remove();

          const failedElm = createDomElement('div', { className: 'ms-lazy-failed' });
          failedElm.appendChild(createDomElement('div', { className: 'ms-icon ms-icon-lazy-failed' }));
          failedElm.appendChild(createDomElement('span', { textContent: errorText ?? this.formatLazyFailed() }));
          this.dropElm?.appendChild(failedElm);
        },
      );
    }

    this.options.isOpen = true;
    this.parentElm.classList.add('ms-parent-open');
    this.choiceElm?.querySelector('div.ms-icon-caret')?.classList.add('open');
    this.dropElm.style.display = 'block';
    this.dropElm.ariaExpanded = 'true';

    if (this.selectAllElm?.parentElement) {
      this.selectAllElm.parentElement.style.display = 'inline-flex';
    }

    if (this.noResultsElm) {
      this.noResultsElm.style.display = 'none';
    }

    if (!this.getDataLength()) {
      if (this.selectAllElm?.parentElement) {
        this.selectAllElm.parentElement.style.display = 'none';
      }
      if (isLazyProcess && isLazyPending && !this._isLazyLoaded && !this.dropElm.querySelector('.ms-loading')) {
        this.dropElm.querySelector('.ms-lazy-failed')?.remove();
        const loadingElm = createDomElement('div', { className: 'ms-loading' });
        loadingElm.appendChild(createDomElement('div', { className: 'ms-icon ms-icon-loading ms-spin' }));
        loadingElm.appendChild(createDomElement('span', { textContent: this.formatLazyLoading() }));
        this.dropElm.appendChild(loadingElm);
      } else if (this.noResultsElm && !this.dropElm.querySelector('.ms-lazy-failed')) {
        this.noResultsElm.style.display = 'block';
      }
    }

    // adjust select drop position, sizes
    this.adjustDropSizeAndPosition();

    if (!isLazyProcess || this._isLazyLoaded) {
      if (this.getDataLength() && this.options.filter) {
        if (this.searchInputElm) {
          this.searchInputElm.value = '';
          this.searchInputElm.focus();
        }
        this.filter(true);
      } else {
        // highlight SelectAll or 1st select option when opening dropdown
        this.focusSelectAllOrList();
      }
    }

    if (this._currentHighlightIndex < 0) {
      // on open drop initial, we'll focus on next available option
      this.moveHighlightDown();
    } else {
      // if it was already opened earlier, we'll keep same option index focused
      this.highlightCurrentOption();
    }

    this._isOpen = true;
    this.options.onOpen();
  }

  protected adjustDropSizeAndPosition() {
    if (this.dropElm) {
      if (this.options.container) {
        let container: HTMLElement;
        if (this.options.container instanceof Node) {
          container = this.options.container as HTMLElement;
        } else if (typeof this.options.container === 'string') {
          container = this.options.container === 'body' ? document.body : (document.querySelector(this.options.container) as HTMLElement);
        }
        container!.appendChild(this.dropElm);
        const { top: offsetTop, left: offsetLeft } = getOffset(this.parentElm);
        this.dropElm.style.top = `${offsetTop + this.parentElm.offsetHeight}px`;
        this.dropElm.style.left = `${offsetLeft}px`;
        this.dropElm.style.width = `${this.parentElm.offsetWidth}px`;
        this.dropElm.style.minWidth = 'auto';
      }

      const minHeight = this.options.minHeight;
      let maxHeight = this.options.maxHeight;
      if (this.options.maxHeightUnit === 'row') {
        maxHeight = getSize(this.dropElm.querySelector('ul>li') as HTMLLIElement, 'outer', 'height') * this.options.maxHeight;
      }
      this.ulElm ??= this.dropElm.querySelector('ul');
      if (this.ulElm) {
        if (minHeight && (!this.options.lazyData || this._isLazyLoaded)) {
          this.ulElm.style.minHeight = `${minHeight}px`;
        }
        this.ulElm.style.maxHeight = `${maxHeight}px`;
      }
      this.dropElm.querySelectorAll<HTMLDivElement>('.multiple').forEach(multElm => {
        multElm.style.width = `${this.options.multipleWidth}px`;
      });

      if (this.options.autoAdjustDropWidthByTextSize) {
        this.adjustDropWidthByText();
      }

      let newPosition = this.options.position;
      if (this.options.autoAdjustDropHeight) {
        // if autoAdjustDropPosition is enable, we 1st need to see what position the drop will be located
        // without necessary toggling it's position just yet, we just want to know the future position for calculation
        if (this.options.autoAdjustDropPosition) {
          const { bottom: spaceBottom, top: spaceTop } = calculateAvailableSpace(this.dropElm);
          const msDropHeight = this.dropElm.getBoundingClientRect().height;
          newPosition = spaceBottom < msDropHeight && spaceTop > spaceBottom ? 'top' : 'bottom';
        }

        // now that we know which drop position will be used, let's adjust the drop height
        this.adjustDropHeight(newPosition);
      }

      if (this.options.autoAdjustDropPosition) {
        this.adjustDropPosition(true);
      }
    }
  }

  protected focusSelectAllOrList() {
    if (this.selectAllElm) {
      this.selectAllElm.focus();
    } else if (this.ulElm) {
      this.ulElm.tabIndex = 0;
      this.ulElm.focus();
    }
  }

  protected highlightCurrentOption(optionElms?: ArrayLike<HTMLDivElement | HTMLLIElement>) {
    optionElms ??= this.dropElm?.querySelectorAll<HTMLDivElement | HTMLLIElement>(OPTIONS_LIST_SELECTOR) || [];
    if (this._currentHighlightIndex <= optionElms.length) {
      const currentOption = optionElms[this._currentHighlightIndex];

      if (currentOption) {
        this.lastFocusedItemKey = currentOption.dataset.key || '';
        this._currentSelectedElm = currentOption;

        // Scroll the current option into view
        // use a global flag to differentiate scroll by mouse or by scrollIntoView
        this.scrolledByMouse = false;
        currentOption.scrollIntoView({ block: 'nearest' });
        this.changeCurrentOptionHighlight(currentOption);
        window.setTimeout(() => (this.scrolledByMouse = true), 10);
      }
    }
  }

  /** Change highlighted option, or remove highlight when nothing is provided */
  protected changeCurrentOptionHighlight(optionElm?: HTMLLIElement | HTMLDivElement) {
    optionElm?.classList.add('highlighted');
    const currentElms = this.dropElm?.querySelectorAll<HTMLLIElement>(OPTIONS_HIGHLIGHT_LIST_SELECTOR) || [];
    currentElms.forEach(option => {
      if (option !== optionElm) {
        option.classList.remove('highlighted');
      }
    });
  }

  protected moveHighlightDown() {
    const optionElms = this.dropElm?.querySelectorAll<HTMLLIElement>(OPTIONS_LIST_SELECTOR) || [];
    const domOptionsCount = optionElms.length;
    const atEnd = this._currentHighlightIndex >= domOptionsCount - 1;

    if (!atEnd) {
      do {
        this._currentHighlightIndex++;
      } while (
        this._currentHighlightIndex < domOptionsCount - 1 &&
        optionElms[this._currentHighlightIndex]?.classList.contains('disabled')
      );
    }
    if (this.options.infiniteScroll && (atEnd || optionElms[this._currentHighlightIndex]?.classList.contains('disabled'))) {
      this.infiniteScrollHandler(null, this._currentHighlightIndex, domOptionsCount);
      // Wrapping can replace the virtual rows, so read the list again.
      this.highlightCurrentOption();
    } else {
      this.highlightCurrentOption(optionElms);
    }
  }

  protected moveHighlightUp() {
    const optionElms = this.dropElm?.querySelectorAll<HTMLLIElement>(OPTIONS_LIST_SELECTOR) || [];
    const idxToCompare = this.options.single ? 0 : 1;
    if (this.virtualScroll && this._currentHighlightIndex <= idxToCompare && this.updateDataStart! > 0 && this.ulElm) {
      const currentOptionElm = optionElms[this._currentHighlightIndex + (this.options.single ? 0 : 1)]; // skip SelectAll when using multiple
      const dataKey = currentOptionElm?.dataset.key;
      this.lastFocusedItemKey = dataKey as string;

      // scroll up by 1 option row to trick the v-scroll in thinking it changed v-scroll page and it needs to recalculate its new offset
      this.ulElm.scrollTop = this.ulElm.scrollTop - currentOptionElm?.getBoundingClientRect().height || 10;

      // moveUp will be recalled by vScroll callback
      this.isMoveUpRecalcRequired = true;
      return;
    }

    while (this._currentHighlightIndex > 0) {
      this._currentHighlightIndex--;
      if (!optionElms[this._currentHighlightIndex]?.classList.contains('disabled')) {
        break;
      }
      if (this.virtualScroll && this._currentHighlightIndex <= idxToCompare && this.updateDataStart! > 0) {
        this.moveHighlightUp();
        return;
      }
    }

    this.highlightCurrentOption(optionElms);
  }

  protected recalculateArrowMove(direction: 'up' | 'down') {
    const optionElms = this.dropElm?.querySelectorAll<HTMLLIElement>(OPTIONS_LIST_SELECTOR) || [];
    const newIdx = Array.from(optionElms).findIndex(el => el.dataset.key === this.lastFocusedItemKey);
    this._currentHighlightIndex = newIdx - 1;
    if (direction === 'down') {
      this.moveHighlightDown();
    } else if (direction === 'up') {
      this.moveHighlightUp();
      this.isMoveUpRecalcRequired = false;
    }
  }

  close(reason?: CloseReason) {
    if (this.options.onBeforeClose(reason) !== false) {
      this._isOpen = false;
      this.options.isOpen = false;
      this.parentElm.classList.remove('ms-parent-open');
      this.choiceElm?.querySelector('div.ms-icon-caret')?.classList.remove('open');
      if (this.dropElm) {
        this.dropElm.style.display = 'none';
        this.dropElm.ariaExpanded = 'false';

        if (this.options.container) {
          this.parentElm.appendChild(this.dropElm);
          this.dropElm.style.top = 'auto';
          this.dropElm.style.left = 'auto';
        }
      }
      this.options.onClose(reason);
    }
  }

  /**
   * apply value to an HTML element as text or as HTML with innerHTML when enabled
   * @param elm
   * @param value
   */
  protected applyAsTextOrHtmlWhenEnabled(elmOrProp: HTMLElement | any, value: string, row?: OptionRowData | OptGroupRowData) {
    if (!elmOrProp) {
      elmOrProp = {};
    }
    if (this.isRenderAsHtml) {
      elmOrProp.innerHTML = (typeof this.options.sanitizer === 'function' ? this.options.sanitizer(value) : value) as unknown as string;
    } else {
      // Selection summaries change with each selection and should not fill the option label cache.
      elmOrProp.textContent = elmOrProp === this.choiceElm?.firstElementChild ? htmlDecode(value) : this.decodeText(value, row);
    }
  }

  private decodeText(value: string | number | boolean, row?: OptionRowData | OptGroupRowData): string {
    if (typeof value !== 'string') {
      return htmlDecode(value);
    }
    if (!/[&<\r\n]/.test(value) && !value.includes('\0')) {
      return value;
    }

    const cached = row && this.decodedText.get(row);
    if (cached?.original === value) {
      return cached.decoded;
    }

    const decoded = htmlDecode(value);
    if (row) {
      this.decodedText.set(row, { original: value, decoded });
    }
    return decoded;
  }

  protected update(ignoreTrigger = false) {
    const valueSelects = this.getSelects();
    let textSelects: string[];
    if (this.options.displayValues) {
      textSelects = valueSelects as string[];
      if (this.getSelects !== DEFAULT_GET_SELECTS) {
        this.getSelects('text');
      }
    } else {
      textSelects = this.getSelects('text');
    }

    const spanElm = this.choiceElm?.querySelector<HTMLSpanElement>('span');
    const sl = valueSelects.length;
    let html = null;

    const getSelectOptionHtml = () => {
      if (this.options.useSelectOptionLabel || this.options.useSelectOptionLabelToHtml) {
        const labels = valueSelects.join(this.options.displayDelimiter);
        return labels;
      }
      return textSelects.join(this.options.displayDelimiter);
    };

    if (spanElm) {
      if (sl === 0) {
        const placeholder = this.options.placeholder || '';
        spanElm.classList.add('ms-placeholder');
        this.applyAsTextOrHtmlWhenEnabled(spanElm, placeholder);
      } else if (sl < this.options.minimumCountSelected) {
        html = getSelectOptionHtml();
      } else if (this.formatAllSelected() && sl === this.dataTotal) {
        html = this.formatAllSelected();
      } else if (this.options.ellipsis && sl > this.options.minimumCountSelected) {
        html = `${textSelects.slice(0, this.options.minimumCountSelected).join(this.options.displayDelimiter)}...`;
      } else if (this.formatCountSelected(sl, this.dataTotal) && sl > this.options.minimumCountSelected) {
        html = this.formatCountSelected(sl, this.dataTotal);
      } else {
        html = getSelectOptionHtml();
      }

      if (html !== null) {
        spanElm?.classList.remove('ms-placeholder');
        this.applyAsTextOrHtmlWhenEnabled(spanElm, html);
      }

      // when showClear option is enabled, show clear icon only when drop has an actual selection
      if (this.options.showClear && this.selectClearElm) {
        const displayState = html ? 'block' : 'none';
        this.selectClearElm.style.display = displayState;
      }

      if (this.options.displayTitle) {
        const selectType = this.options.useSelectOptionLabel || this.options.useSelectOptionLabelToHtml ? 'value' : 'text';
        spanElm.title = this.getSelects(selectType).join(this.options.displayDelimiter);
      }
    }

    // set selects to select
    if (this.elm instanceof HTMLSelectElement) {
      const selectedValues = this.getSelects();
      if (this.options.single) {
        this.elm.value = selectedValues.length ? (selectedValues[0] as string) : '';
      } else {
        // when multiple values could be set, we need to loop through each
        const selectedValueSet = new Set(selectedValues);
        Array.from(this.elm.options).forEach(option => {
          option.selected = selectedValueSet.has(option.value);
        });
      }
    }

    // trigger <select> change event
    if (!ignoreTrigger) {
      this.elm.dispatchEvent(new Event('change'));
    }
  }

  protected updateSelected(rows?: HtmlStruct[]) {
    const inputs = new Map<string | undefined, HTMLInputElement>();
    this.dropElm?.querySelectorAll<HTMLInputElement>('input[data-key]').forEach(input => inputs.set(input.dataset.key, input));
    for (let i = this.updateDataStart!; i < this.updateDataEnd!; i++) {
      const row = this.updateData[i];
      const inputElm = inputs.get(row._key);
      if (inputElm) {
        inputElm.checked = row.selected;
        const closestLiElm = inputElm.closest('li');
        const iconDivElm = closestLiElm?.querySelector('.icon-checkbox-container div');
        if (closestLiElm) {
          if (row.selected && !closestLiElm.classList.contains('selected')) {
            closestLiElm.classList.add('selected');
            closestLiElm.ariaSelected = 'true';
            if (iconDivElm) {
              const iconClass = selectionIconClass(true, inputElm.type === 'radio' ? 'radio' : 'check');
              if (iconDivElm.className !== iconClass) {
                iconDivElm.className = iconClass;
              }
            }
          } else if (!row.selected) {
            if (closestLiElm.classList.contains('selected')) {
              closestLiElm.classList.remove('selected');
            }
            if (closestLiElm.ariaSelected !== 'false') {
              closestLiElm.ariaSelected = 'false';
            }
            if (iconDivElm) {
              const partial = 'children' in row && (row as OptGroupRowData).children.some(child => child?.selected);
              const iconClass = selectionIconClass(false, 'check', partial ? 'partial-group' : undefined);
              if (iconDivElm.className !== iconClass) {
                iconDivElm.className = iconClass;
              }
            }
          }
        }
      }
    }

    this.updateListVisibility();

    if (this.virtualScroll) {
      if (rows) {
        this.virtualScroll.rows = rows;
      } else if (!this.refreshCachedVirtualRows()) {
        this.virtualScroll.rows = this.getListRows();
      }
    }
  }

  private refreshCachedVirtualRows() {
    const virtualScroll = this.virtualScroll;
    const data = this.data;
    if (
      !virtualScroll ||
      !data ||
      this.initListItem !== MultipleSelectInstance.prototype.initListItem ||
      this.isRenderAsHtml ||
      this.options.cssStyler !== defaultCssStyler
    ) {
      return false;
    }

    const extraRows = (this.options.infiniteScroll ? 1 : 0) + 1;
    if (virtualScroll.rows.length !== data.length + extraRows) {
      return false;
    }

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      if (isOptGroup(row) || row.divider || !row.visible) {
        return false;
      }

      const cached = this.rowCache.get(row);
      if (cached?.rows.length !== 1 || virtualScroll.rows[i] !== cached.rows[0]) {
        return false;
      }

      if (!this.isCachedOptionRowCurrent(row, 0, row.title || '', cached)) {
        const updateDataLength = this.updateData.length;
        let refreshedRows: HtmlStruct[];
        try {
          refreshedRows = this.initListItem(row);
        } finally {
          this.updateData.length = updateDataLength;
        }
        virtualScroll.rows[i] = refreshedRows[0];
      }
    }

    return true;
  }

  private get selectAllIconClass() {
    return selectionIconClass(this.isAllSelected, 'check', this.isPartiallyAllSelected ? 'partial-all' : undefined);
  }

  private syncSelectAll() {
    if (this.selectAllElm) {
      const ariaChecked = String(this.isAllSelected);
      if (this.selectAllElm.ariaChecked !== ariaChecked) {
        this.selectAllElm.ariaChecked = ariaChecked;
      }
      const icon = this.selectAllElm.parentElement?.querySelector('div');
      if (icon && icon.className !== this.selectAllIconClass) {
        icon.className = this.selectAllIconClass;
      }
      this.selectAllElm.checked = this.isAllSelected;
    }
  }

  private updateListVisibility() {
    const noResult = !this.data?.some(row => row.visible);
    this.syncSelectAll();
    toggleElement(this.selectAllParentElm, !noResult);
    toggleElement(this.noResultsElm, noResult);
  }

  getData() {
    return this.options.data;
  }

  getDataLength() {
    return this.data?.length ?? 0;
  }

  /**
   * Get current options, by default we'll return an immutable deep copy of the options to avoid conflicting with the lib
   * but in rare occasion we might want to the return the actual, but mutable, options
   * @param {Boolean} [returnDeepCopy]
   */
  getOptions(returnDeepCopy = true) {
    if (!returnDeepCopy) {
      return this.options;
    }
    // deep copy and remove data
    const options = { ...this.options };
    delete options.data;

    return deepCopy<MultipleSelectOption>(options);
  }

  refreshOptions(options: Partial<MultipleSelectOption>) {
    // If the objects are equivalent then avoid the call of destroy / init methods
    if (Object.keys(options).every(key => options[key as keyof MultipleSelectOption] === this.options[key as keyof MultipleSelectOption])) {
      return;
    }
    this.options = { ...this.options, ...options };
    this.destroy(false);
    this.init();
  }

  getDropElement() {
    return this.dropElm;
  }

  getParentElement() {
    return this.parentElm;
  }

  // value html, or text, default: 'value'
  getSelects<T extends 'text' | 'value'>(type: T = 'value' as T) {
    const values: Array<string | number | boolean> = [];
    for (const row of this.data || []) {
      if (isOptGroup(row)) {
        let selectedChildren = 0;
        let selectedLabels: string[] | undefined;
        for (const child of row.children) {
          if (!child?.selected) {
            continue;
          }
          selectedChildren++;

          if (type === 'value' || this.options.single) {
            values.push(type === 'value' ? child._value || child[type] : child[type]);
          } else {
            (selectedLabels ??= []).push(child.text);
          }
        }

        if (selectedChildren && type === 'text' && !this.options.single) {
          values.push(['[', row.label, `: ${selectedLabels?.join(', ') ?? ''}`, ']'].join(''));
        }
      } else if (row.selected) {
        values.push(type === 'value' ? row._value || row[type] : row[type]);
      }
    }
    return values as T extends 'text' ? string[] : Array<string | number | boolean>;
  }

  private getSelectedValuesAndLabels() {
    const labels: string[] = [];
    const values: Array<string | number | boolean> = [];

    for (const row of this.data || []) {
      if (isOptGroup(row)) {
        let selectedLabels: string[] | undefined;
        for (const child of row.children) {
          if (!child?.selected) {
            continue;
          }
          values.push(child._value || child.value);
          if (this.options.single) {
            labels.push(child.text);
          } else {
            (selectedLabels ??= []).push(child.text);
          }
        }
        if (selectedLabels?.length) {
          labels.push(['[', row.label, `: ${selectedLabels.join(', ')}`, ']'].join(''));
        }
      } else if (row.selected) {
        values.push(row._value || row.value);
        labels.push(row.text);
      }
    }

    return { labels, values };
  }

  setSelects(values: any[], type = 'value', ignoreTrigger = false) {
    let hasChanged = false;
    const valueSet = new Set(values);
    this.forEachOption(row => {
      let selected: boolean;
      if (type === 'text') {
        if (this.isRenderAsHtml) {
          const divElm = document.createElement('div');
          this.applyAsTextOrHtmlWhenEnabled(divElm, row.text, row);
          selected = valueSet.has(divElm.textContent?.trim() ?? '');
        } else {
          selected = valueSet.has(this.decodeText(row.text, row).trim());
        }
      } else {
        selected = valueSet.has(row._value || row.value);
        if (!selected && row.value === `${+row.value}`) {
          selected = valueSet.has(+row.value);
        }
      }

      if (row.selected !== selected) {
        hasChanged = true;
      }
      row.selected = selected;
    });

    if (hasChanged) {
      this.updateSelection(ignoreTrigger);
    }
  }

  enable() {
    if (this.choiceElm) {
      this.choiceElm.classList.remove('disabled');
      this.choiceElm.disabled = false;
    }
    if (this.dropElm) {
      this.dropElm.inert = false;
    }
  }

  disable() {
    if (this.choiceElm) {
      this.choiceElm.classList.add('disabled');
      this.choiceElm.disabled = true;
    }
    if (this.dropElm) {
      this.dropElm.inert = true;
    }
  }

  check(value: any) {
    const option = findByParam(this.data, 'value', value);
    if (!option) {
      return;
    }
    this._check(option, true);
  }

  uncheck(value: any) {
    const option = findByParam(this.data, 'value', value);
    if (!option) {
      return;
    }
    this._check(option, false);
  }

  protected _check(option: OptGroupRowData | OptionRowData, checked: boolean) {
    if (this.options.single) {
      this._checkAll(false, true);
    }
    option.selected = checked;
    this.updateSelection();
  }

  checkAll() {
    this._checkAll(true);
  }

  uncheckAll() {
    this._checkAll(false);
  }

  /**
   * Replace the current data/options with a new data set and re-render the dropdown.
   * @param data - The new data to load (array of options, object, string array, or group array).
   * @param renderFilterAndSearchAll - If true, re-render filter/search UI as well (default: false).
   */
  setData(data: CollectionData, renderFilterAndSearchAll = false) {
    this.lazyDataRequestId++;
    const searchText = this.searchInputElm?.value ?? '';
    const focusedControl =
      document.activeElement === this.searchInputElm
        ? 'search'
        : document.activeElement === this.selectAllElm
          ? 'select-all'
          : document.activeElement === this.okButtonElm
            ? 'ok'
            : undefined;

    emptyElement(this.elm);
    this.destroyVirtualScroll();
    this.ulElm?.remove();
    this.options.data = data;
    this.fromHtml = false;
    this.dropElm?.querySelector('.ms-loading')?.remove();
    this.dropElm?.querySelector('.ms-lazy-failed')?.remove();
    this.initializeDataAndSelection();

    if (renderFilterAndSearchAll) {
      this.dropElm?.querySelectorAll('.ms-search, .ms-select-all, .ms-ok-button').forEach(elm => elm.remove());
      this.filterParentElm = undefined;
      this.selectAllParentElm = undefined;
      this.selectAllElm = undefined;
      this.okButtonElm = undefined;
    }

    this.initList(renderFilterAndSearchAll);
    if (renderFilterAndSearchAll && this.searchInputElm) {
      this.searchInputElm.value = searchText;
    }
    this.filterText = '';
    if (searchText.trim()) {
      this.filter(true);
    }
    this.updateListVisibility();

    if (renderFilterAndSearchAll) {
      if (focusedControl === 'search') {
        this.searchInputElm?.focus();
      } else if (focusedControl === 'select-all') {
        this.selectAllElm?.focus();
      } else if (focusedControl === 'ok') {
        this.okButtonElm?.focus();
      }
    }

    this.update();
    this.adjustDropSizeAndPosition();
  }

  protected isCheckableRow(row: OptionRowData | OptGroupRowData | null | undefined, ignoreUpdate?: boolean): boolean {
    return !!row && !row.disabled && !row.divider && !!(ignoreUpdate || row.visible);
  }

  protected _checkAll(checked: boolean, ignoreUpdate?: boolean) {
    this.forEachOption(row => {
      if (this.isCheckableRow(row, ignoreUpdate)) {
        row.selected = checked;
      }
    });

    if (!ignoreUpdate) {
      this.updateSelection();
    }
  }

  protected _checkGroup(group: any, checked: boolean, ignoreUpdate?: boolean) {
    group.selected = checked;
    group.children.forEach((row: OptionRowData) => {
      if (this.isCheckableRow(row, ignoreUpdate)) {
        row.selected = checked;
      }
    });

    if (!ignoreUpdate) {
      this.updateSelection();
    }
  }

  checkInvert() {
    if (this.options.single) {
      return;
    }
    this.forEachOption(row => {
      if (!row.divider) {
        row.selected = !row.selected;
      }
    });
    this.updateSelection();
  }

  private forEachOption(visit: (option: OptionRowData) => void) {
    for (const row of this.data || []) {
      if (isOptGroup(row)) {
        row.children.forEach(child => {
          if (child) {
            visit(child);
          }
        });
      } else {
        visit(row);
      }
    }
  }

  private updateSelection(ignoreTrigger = false) {
    this.initSelected(ignoreTrigger);
    this.updateSelected();
    this.update(ignoreTrigger);
  }

  focus() {
    this.choiceElm?.focus();
    this.options.onFocus();
  }

  blur() {
    this.choiceElm?.blur();
    this.options.onBlur();
  }

  refresh() {
    this.destroy(false);
    this.init();
  }

  private normalizeFilterText(row: OptionRowData | OptGroupRowData, text: string): string {
    const parser = this.options.diacriticParser;
    if (typeof parser === 'function') {
      return removeDiacritics(text.toLowerCase(), parser);
    }

    const cached = this.normalizedFilterText.get(row);
    if (cached?.original === text) {
      return cached.normalized;
    }
    const normalized = removeDiacritics(text.toLowerCase());
    this.normalizedFilterText.set(row, { original: text, normalized });
    return normalized;
  }

  protected filter(ignoreTrigger?: boolean) {
    const originalSearch = this.searchInputElm?.value.trim() ?? '';
    const search = originalSearch.toLowerCase();

    if (this.filterText === search) {
      return;
    }
    this.filterText = search;

    let normalizedSearch: string | undefined;
    const getSearch = () =>
      typeof this.options.diacriticParser === 'function'
        ? removeDiacritics(search, this.options.diacriticParser)
        : (normalizedSearch ??= removeDiacritics(search));
    const filterRow = (row: OptionRowData, parent?: OptGroupRowData) => {
      const text = `${row.text ?? ''}`;
      row.visible = this.options.customFilter({
        text: this.normalizeFilterText(row, text),
        search: getSearch(),
        originalText: text,
        originalSearch,
        row,
        ...(parent && { parent }),
      });
    };

    for (const row of this.data || []) {
      if (isOptGroup(row)) {
        if (this.options.filterGroup) {
          const rowLabel = `${row.label ?? ''}`;
          const visible = this.options.customFilter({
            label: this.normalizeFilterText(row, rowLabel),
            search: getSearch(),
            originalLabel: rowLabel,
            originalSearch,
            row,
          });

          row.visible = visible;
          for (const child of row.children) {
            if (child) {
              child.visible = visible;
            }
          }
        } else {
          for (const child of row.children) {
            if (child) {
              filterRow(child, row);
            }
          }
          row.visible = row.children.some(child => child?.visible);
        }
      } else {
        filterRow(row);
      }
    }

    const eventCalled = this.recalculateSelectedState();
    const rows = this.initListItems(false);
    if (!ignoreTrigger) {
      this.triggerSelectedStateChange(eventCalled);
    }
    this.updateSelected(rows); // no need to recreate the rows list twice
    this.reconcileCurrentHighlight();

    if (!ignoreTrigger) {
      this.options.onFilter(originalSearch);
    }
  }

  private reconcileCurrentHighlight() {
    const optionElms = Array.from(this.dropElm?.querySelectorAll<HTMLLIElement | HTMLDivElement>(OPTIONS_LIST_SELECTOR) || []).filter(
      optionElm => !optionElm.classList.contains('ms-select-all') || optionElm.style.display !== 'none',
    );
    const currentKey = this._currentSelectedElm?.dataset.key || this.lastFocusedItemKey;
    let currentIndex = currentKey
      ? optionElms.findIndex(optionElm => optionElm.dataset.key === currentKey && !optionElm.classList.contains('disabled'))
      : -1;

    if (currentIndex < 0) {
      this._currentSelectedElm = undefined;
      this.lastFocusedItemKey = '';
      this.changeCurrentOptionHighlight();
      currentIndex = optionElms.findIndex(optionElm => !optionElm.classList.contains('disabled'));
      if (currentIndex < 0) {
        this._currentHighlightIndex = -1;
        return;
      }
    }

    this._currentHighlightIndex = currentIndex;
    const currentOption = optionElms[currentIndex];
    this._currentSelectedElm = currentOption;
    this.lastFocusedItemKey = currentOption.dataset.key || '';
    this.changeCurrentOptionHighlight(currentOption);
    currentOption.scrollIntoView?.({ block: 'nearest' });
  }

  protected adjustDropHeight(position: 'bottom' | 'top') {
    const isDropPositionBottom = position !== 'top';
    const filterHeight = this.filterParentElm?.getBoundingClientRect().height ?? 0;
    const okButtonHeight = this.okButtonElm?.getBoundingClientRect().height ?? 0;
    const selectAllHeight = this.options.single ? 0 : (this.selectAllParentElm?.getBoundingClientRect().height ?? 0);
    const msDropMinimalHeight = filterHeight + okButtonHeight + selectAllHeight + 5;

    const { bottom: spaceBottom, top: spaceTop } = calculateAvailableSpace(this.parentElm);

    let newHeight = this.options.maxHeight;
    if (isDropPositionBottom) {
      newHeight = spaceBottom - msDropMinimalHeight - this.options.adjustedHeightPadding;
    } else {
      newHeight = spaceTop - msDropMinimalHeight - this.options.adjustedHeightPadding;
    }

    if (!this.options.maxHeight || (this.options.maxHeight && newHeight < this.options.maxHeight)) {
      const ulElm = this.dropElm?.querySelector('ul');
      if (ulElm) {
        ulElm.style.maxHeight = `${newHeight}px`;
      }
      return true; // return true, since we adjusted the drop height
    }

    // if we reached this line, we can assume that the drop height wasn't adjusted
    return false;
  }

  protected adjustDropPosition(forceToggle: boolean) {
    let position = 'bottom';

    if (this.dropElm && this.parentElm) {
      const { bottom: spaceBottom, top: spaceTop } = calculateAvailableSpace(this.dropElm);
      const { top: selectOffsetTop, left: selectOffsetLeft } = getOffset(this.parentElm) as HtmlElementPosition;
      const { height: msDropHeight, width: msDropWidth } = this.dropElm.getBoundingClientRect();
      const windowWidth = document.body.offsetWidth || window.innerWidth;
      const selectParentWidth = this.parentElm.getBoundingClientRect().width;

      // find the optimal position of the drop (always choose "bottom" as the default to use)
      if (spaceBottom > msDropHeight) {
        position = 'bottom';
      } else if (msDropHeight > spaceBottom && spaceTop > spaceBottom) {
        if (this.options.container) {
          // when using a container, we need to offset the drop ourself
          // and also make sure there's space available on top before doing so
          let newOffsetTop = selectOffsetTop - msDropHeight;
          if (newOffsetTop < 0) {
            newOffsetTop = 0;
          }

          if (newOffsetTop > 0 || forceToggle) {
            position = 'top';
            this.dropElm.style.top = `${newOffsetTop}px`;
          }
        } else {
          // without container, we simply need to add the "top" class to the drop
          position = 'top';
          this.dropElm.classList.add(position);
        }
        this.dropElm.classList.remove('bottom');
      }

      // auto-adjust left/right position
      if (windowWidth - msDropWidth < selectOffsetLeft) {
        this.dropElm.style.left = `${selectOffsetLeft - (msDropWidth - selectParentWidth)}px`;
      }
    }

    return position;
  }

  protected adjustDropWidthByText() {
    const dropElm = this.dropElm;
    const list = dropElm?.querySelector('ul');
    if (!dropElm || !list) {
      return;
    }

    const referenceWidth = this.options.dropWidth || this.options.width || this.parentElm.scrollWidth;
    const selectAllWidth = dropElm.querySelector<HTMLSpanElement>('.ms-select-all span')?.clientWidth ?? 0;
    const scrollbarWidth = list.scrollHeight > list.clientHeight ? this.getScrollbarWidth() : 0;

    let widestLabel = 0;
    let padding = getComputedSize(list, 'paddingLeft') * 2;
    let measuredPadding = false;
    list.querySelectorAll('li').forEach(row => {
      const span = row.querySelector('span');
      if (!span?.textContent) {
        return;
      }
      const label = row.querySelector('label');
      if (!label) {
        return;
      }

      if (!measuredPadding) {
        padding += getComputedSize(row, 'paddingLeft') * 2;
        padding += getComputedSize(label, 'paddingLeft') * 2;
        padding += getComputedSize(span, 'paddingLeft');
        padding += row.querySelector<HTMLElement>('.icon-checkbox-container')?.offsetWidth ?? 0;
        measuredPadding = true;
      }

      widestLabel = Math.max(widestLabel, span.offsetWidth);
    });

    let contentWidth = Math.max(widestLabel + padding + scrollbarWidth, selectAllWidth);
    if (this.options.maxWidth && contentWidth > this.options.maxWidth) {
      contentWidth = this.options.maxWidth;
    }
    if (this.options.minWidth && contentWidth < this.options.minWidth) {
      contentWidth = this.options.minWidth;
    }

    const referenceWidthPx = Number(referenceWidth);
    const comparableWidth = Number.isNaN(referenceWidthPx) ? getComputedSize(dropElm, 'width') : referenceWidthPx;
    if (referenceWidth === '100%' || comparableWidth < contentWidth) {
      dropElm.style.minWidth = 'auto';
      dropElm.style.width = `${contentWidth}px`;
    }
  }

  getScrollbarWidth() {
    const outer = createDomElement('div', { style: { visibility: 'hidden', width: '100px' } });
    document.body.appendChild(outer);

    const widthNoScroll = outer.offsetWidth;
    // force scrollbars
    outer.style.overflow = 'scroll';

    // add innerdiv
    const inner = createDomElement('div', { style: { width: '100%' } });
    outer.appendChild(inner);

    const widthWithScroll = inner.offsetWidth;

    // remove divs
    outer.parentNode?.removeChild(outer);

    return widthNoScroll - widthWithScroll;
  }

  // five text formatters, it could be string patterns or formatter callback functions

  formatAllSelected() {
    return this.options.allSelectedText || this.options.formatAllSelected();
  }

  formatCountSelected(selectedCount: number, totalCount: number) {
    if (this.options.countSelectedText) {
      return this.options.countSelectedText.replace('#', `${selectedCount}`).replace('%', `${totalCount}`);
    }
    return this.options.formatCountSelected(selectedCount, totalCount);
  }

  formatNoMatchesFound() {
    return this.options.noMatchesFoundText || this.options.formatNoMatchesFound();
  }

  formatOkButton() {
    return this.options.okButtonText || this.options.formatOkButton();
  }

  formatLazyLoading() {
    return this.options.lazyLoadingText || this.options.formatLazyLoading();
  }

  formatLazyFailed() {
    return this.options.lazyFailedText || this.options.formatLazyFailed();
  }

  formatSelectAll() {
    return this.options.selectAllText || this.options.formatSelectAll();
  }
}

const DEFAULT_GET_SELECTS = MultipleSelectInstance.prototype.getSelects;
