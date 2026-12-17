// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { getDefaultOptions } from '../constants.js';

describe('default options', () => {
  it('returns fresh defaults and includes the default filter and locale formatters', () => {
    const first = getDefaultOptions();
    const second = getDefaultOptions();
    first.placeholder = 'Changed';

    expect(second.placeholder).toBe('');
    expect(first.formatSelectAll?.()).toBe('[Select all]');
    expect(first.customFilter?.({ text: 'Alpha', search: 'ph' } as any)).toBe(true);
    expect(first.customFilter?.({ text: 'Alpha', label: 'Bravo', search: 'rav' } as any)).toBe(true);
  });

  it('escapes markup when the browser sanitizer API is unavailable', () => {
    const sanitizer = getDefaultOptions().sanitizer!;
    expect(sanitizer(`<img src="x" onerror='alert(1)'> &`)).toBe('&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt; &amp;');
  });

  it('uses the browser sanitizer API when available', () => {
    const originalSetHTML = Object.getOwnPropertyDescriptor(Element.prototype, 'setHTML');
    class TestSanitizer {
      constructor(readonly config: object) {}
    }
    const setHTML = vi.fn(function (this: HTMLDivElement, html: string) {
      this.innerHTML = html;
    });
    vi.stubGlobal('Sanitizer', TestSanitizer);
    Object.defineProperty(Element.prototype, 'setHTML', { configurable: true, value: setHTML });

    try {
      expect(getDefaultOptions().sanitizer?.('<b>safe</b>')).toBe('<b>safe</b>');
      expect(setHTML).toHaveBeenCalledWith('<b>safe</b>', expect.objectContaining({ sanitizer: expect.any(TestSanitizer) }));
    } finally {
      vi.unstubAllGlobals();
      if (originalSetHTML) {
        Object.defineProperty(Element.prototype, 'setHTML', originalSetHTML);
      } else {
        Reflect.deleteProperty(Element.prototype, 'setHTML');
      }
    }
  });
});
