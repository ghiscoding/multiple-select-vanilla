export { MultipleSelectInstance } from './MultipleSelectInstance.js';
export type {
  CollectionData,
  HtmlStruct,
  InferDOMType,
  LabelFilter,
  OptGroupRowData,
  OptionDataObject,
  OptionRowData,
  OptionRowDivider,
  TextFilter,
  VirtualCache,
  VirtualScrollOption,
} from './models/interfaces.js';
export type * from './models/locale.interface.js';
export type * from './models/multipleSelectOption.interface.js';
export { multipleSelect } from './multiple-select.js';
export { BindingEventService, type ElementEventListener } from './services/binding-event.service.js';
export { VirtualScroll } from './services/virtual-scroll.js';
export {
  calculateAvailableSpace,
  classNameToList,
  convertItemRowToHtml,
  createDomElement,
  createDomStructure,
  emptyElement,
  findParent,
  getOffset,
  getSize,
  type HtmlElementPosition,
  insertAfter,
  omitProp,
  toggleElement,
  windowScrollPosition,
} from './utils/domUtils.js';
export {
  compareObjects,
  deepCopy,
  findByParam,
  isDefined,
  objectRemoveEmptyProps,
  removeDiacritics,
  removeUndefined,
  setDataKeys,
} from './utils/utils.js';
