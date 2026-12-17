import type { TrustedHTML } from 'trusted-types/lib';

export type InferDOMType<T> = T extends CSSStyleDeclaration ? Partial<CSSStyleDeclaration> : T extends infer R ? R : any;

export type OptionDataObject = { [value: string]: number | string | boolean };

export interface OptionRowDivider {
  divider: boolean;
}

export interface HtmlStruct {
  tagName: keyof HTMLElementTagNameMap;
  props?: any;
  attrs?: Record<any, string>;
  children?: HtmlStruct[];
}

export interface CachedOptionRow {
  text: string;
  value: OptionRowData['value'];
  key?: string;
  title: string;
  classes?: string;
  disabled?: boolean;
  selected?: boolean | number;
  level: number;
  single: boolean | undefined;
  singleRadio: boolean | undefined;
  multiple: boolean | undefined;
  selectItemName: string;
  rows: HtmlStruct[];
}

export type CollectionData =
  { [value: string]: number | string | boolean } | Array<number | string | boolean | OptionRowData | OptionRowDivider | OptGroupRowData>;

export interface OptionRowData {
  text: string;
  value: string | number | boolean;
  classes?: string;
  divider?: string;
  disabled?: boolean;
  selected?: boolean | number;
  visible?: boolean | string;
  title?: string;
  type?: 'option' | 'optgroup';
  _data?: { divider?: string };
  _key?: string;
  _value?: string | number | boolean;
}

export interface OptGroupRowData extends Omit<OptionRowData, 'text' | 'value'> {
  label: string;
  value?: string | number | boolean;
  children: Array<OptionRowData>;
}

export interface VirtualCache {
  bottom: number;
  data: HtmlStruct[];
  scrollTop: number;
  top: number;
}

export interface VirtualScrollOption {
  rows: HtmlStruct[];
  scrollEl: HTMLElement;
  contentEl: HTMLElement;
  callback: () => void;
  sanitizer?: (html: string) => string | TrustedHTML;
}

export interface LabelFilter {
  label: string;
  search: string;
  originalLabel: string;
  originalSearch: string;
  row: OptionRowData | OptGroupRowData;
}

export interface TextFilter {
  text: string;
  search: string;
  originalText: string;
  originalSearch: string;
  row: OptionRowData | OptGroupRowData;
  parent?: OptionRowData | OptGroupRowData;
}
