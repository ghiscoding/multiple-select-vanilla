import { describe, expect, it } from 'vitest';
import * as api from '../index.js';

describe('public entry point', () => {
  it('exports the supported runtime API', () => {
    expect(Object.keys(api).sort()).toEqual(
      [
        'MultipleSelectInstance',
        'BindingEventService',
        'VirtualScroll',
        'calculateAvailableSpace',
        'classNameToList',
        'compareObjects',
        'convertItemRowToHtml',
        'createDomElement',
        'createDomStructure',
        'deepCopy',
        'emptyElement',
        'findByParam',
        'findParent',
        'getOffset',
        'getSize',
        'isDefined',
        'insertAfter',
        'multipleSelect',
        'objectRemoveEmptyProps',
        'omitProp',
        'removeDiacritics',
        'removeUndefined',
        'setDataKeys',
        'toggleElement',
        'windowScrollPosition',
      ].sort(),
    );
  });
});
