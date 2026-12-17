import { describe, expect, it, vi } from 'vitest';
import {
  compareObjects,
  deepCopy,
  findByParam,
  isDefined,
  objectRemoveEmptyProps,
  removeDiacritics,
  removeUndefined,
  setDataKeys,
} from '../utils/utils.js';

describe('setDataKeys', () => {
  it('assigns keys to options and groups while preserving visibility and skipping dividers and whitespace', () => {
    const data: any[] = [
      { text: 'First', visible: false },
      { type: 'optgroup', children: [null, { text: 'Child' }, { divider: true }, { text: 'Hidden', visible: false }] },
      { divider: true },
    ];

    expect(setDataKeys(data)).toBe(3);
    expect(data[0]).toMatchObject({ _key: 'option_0', visible: false });
    expect(data[1]).toMatchObject({ _key: 'group_1', visible: true });
    expect(data[1].children[1]).toMatchObject({ _key: 'option_1_1', visible: true });
    expect(data[1].children[2]._key).toBeUndefined();
    expect(data[1].children[3]).toMatchObject({ _key: 'option_1_3', visible: false });
    expect(data[2]._key).toBeUndefined();
  });
});

describe('findByParam', () => {
  it('finds grouped options and applies numeric coercion only to canonical numeric strings', () => {
    const canonical = { value: '1' };
    const padded = { value: '01' };
    const data = [{ type: 'optgroup', children: [null, canonical, padded] }];

    expect(findByParam(data, 'value', 1)).toBe(canonical);
    expect(findByParam(data, 'value', '01')).toBe(padded);
    expect(findByParam(data, 'value', 2)).toBeUndefined();
    expect(findByParam(null, 'value', 1)).toBeUndefined();
  });
});

describe('data helpers', () => {
  it('compares shared properties and optionally requires equal property counts', () => {
    expect(compareObjects({ value: 1 }, { value: 1, extra: true })).toBe(true);
    expect(compareObjects({ value: 1 }, { value: 1, extra: true }, true)).toBe(false);
    expect(compareObjects({ value: 1 }, { value: 2 })).toBe(false);
    expect(isDefined(0)).toBe(true);
    expect(isDefined(false)).toBe(true);
    expect(isDefined('')).toBe(false);
    expect(isDefined(null)).toBe(false);
  });

  it('copies nested objects and arrays without sharing references', () => {
    const original = { nested: [{ value: 1 }], callback: () => 1 };
    const copy = deepCopy(original);
    copy.nested[0].value = 2;
    expect(original.nested[0].value).toBe(1);
    expect(copy.callback).toBe(original.callback);
  });

  it('removes only the requested empty properties while preserving zero and false', () => {
    expect(objectRemoveEmptyProps({ empty: '', missing: null, zero: 0, disabled: false }, ['empty'])).toEqual({
      missing: null,
      zero: 0,
      disabled: false,
    });
    expect(objectRemoveEmptyProps({ empty: '', nil: null, zero: 0 })).toEqual({ zero: 0 });
    expect(objectRemoveEmptyProps('unchanged')).toBe('unchanged');
  });

  it('removes empty and nullish values in place while retaining false and zero', () => {
    const value = { empty: '', missing: undefined, nil: null, zero: 0, disabled: false };
    expect(removeUndefined(value)).toBe(value);
    expect(value).toEqual({ zero: 0, disabled: false });
  });

  it('normalizes accents and delegates to a custom parser when provided', () => {
    const parser = vi.fn(() => 'custom');
    expect(removeDiacritics('Crème brûlée')).toBe('Creme brulee');
    expect(removeDiacritics('Crème', parser)).toBe('custom');
    expect(parser).toHaveBeenCalledExactlyOnceWith('Crème');
    expect(removeDiacritics(7 as unknown as string)).toBe(7);
  });

  it('reports when the platform does not provide String.normalize', () => {
    const descriptor = Object.getOwnPropertyDescriptor(String.prototype, 'normalize');
    Reflect.deleteProperty(String.prototype, 'normalize');
    try {
      expect(() => removeDiacritics('plain text')).toThrow(/function is not defined/);
    } finally {
      if (descriptor) {
        Object.defineProperty(String.prototype, 'normalize', descriptor);
      }
    }
  });
});
