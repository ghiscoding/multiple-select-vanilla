import { describe, expect, it } from 'vitest';
import { locales } from '../locales/all-locales.js';

describe('bundled locales', () => {
  it.each(Object.entries(locales))('provides all message formatters for %s', (_key, locale) => {
    const selectedCount = locale.formatCountSelected(2, 5);
    const messages = [
      locale.formatSelectAll(),
      locale.formatAllSelected(),
      selectedCount,
      locale.formatNoMatchesFound(),
      locale.formatOkButton(),
      locale.formatLazyLoading(),
      locale.formatLazyFailed(),
    ];

    for (const message of messages) {
      expect(message).toBeTypeOf('string');
      expect(message).not.toBe('');
    }
    expect(selectedCount).toContain('2');
    expect(selectedCount).toContain('5');
  });
});
