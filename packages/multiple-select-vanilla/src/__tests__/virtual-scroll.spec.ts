// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { HtmlStruct } from '../models/interfaces.js';
import { VirtualScroll } from '../services/virtual-scroll.js';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('VirtualScroll', () => {
  it('renders clusters, updates after scrolling, and replaces rows on reset', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(20);
    const list = document.createElement('ul');
    document.body.append(list);
    const rows = (prefix: string, count: number): HtmlStruct[] =>
      Array.from({ length: count }, (_, i) => ({ tagName: 'li', props: { textContent: `${prefix} ${i}` } }));
    const callback = vi.fn();
    const scroll = new VirtualScroll({ rows: rows('Old', 500), contentEl: list, scrollEl: list, callback });
    expect(list.textContent).toContain('Old 0');
    expect(list.textContent).not.toContain('Old 300');
    expect(list.querySelector('.virtual-scroll-bottom')).not.toBeNull();

    list.scrollTop = 3000;
    list.dispatchEvent(new Event('scroll'));
    expect(callback).toHaveBeenCalledOnce();
    expect(scroll.dataStart).toBe(150);
    expect(list.textContent).toContain('Old 150');
    expect(list.querySelector('.virtual-scroll-top')).not.toBeNull();

    list.scrollTop = 0;
    scroll.reset(rows('New', 2));
    expect(list.textContent).toBe('New 0New 1');
    expect(scroll.dataEnd).toBe(2);
    scroll.destroy();
    list.scrollTop = 3000;
    list.dispatchEvent(new Event('scroll'));
    expect(callback).toHaveBeenCalledOnce();
    expect(list.children).toHaveLength(0);
  });
});
