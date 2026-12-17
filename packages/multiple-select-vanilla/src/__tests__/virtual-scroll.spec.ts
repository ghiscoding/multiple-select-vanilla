// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { HtmlStruct } from '../models/interfaces.js';
import { VirtualScroll } from '../services/virtual-scroll.js';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('VirtualScroll', () => {
  it('renders a partial final cluster without reading beyond the available rows', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(20);
    const list = document.createElement('ul');
    document.body.append(list);
    const source: HtmlStruct[] = Array.from({ length: 201 }, (_, i) => ({ tagName: 'li', props: { textContent: `Item ${i}` } }));
    const outOfBounds = vi.fn();
    const rows = new Proxy(source, {
      get(target, key, receiver) {
        if (typeof key === 'string' && /^\d+$/.test(key) && Number(key) >= target.length) {
          outOfBounds(key);
        }
        return Reflect.get(target, key, receiver);
      },
    });
    const scroll = new VirtualScroll({ rows, contentEl: list, scrollEl: list, callback: vi.fn() });
    try {
      list.scrollTop = 3000;
      list.dispatchEvent(new Event('scroll'));
      expect(scroll.dataStart).toBe(150);
      expect(scroll.dataEnd).toBe(350);
      expect(list.querySelectorAll('li:not(.virtual-scroll-top)')).toHaveLength(51);
      expect(list.lastElementChild?.textContent).toBe('Item 200');
      expect(outOfBounds).not.toHaveBeenCalled();
    } finally {
      scroll.destroy();
    }
  });

  it('updates the bottom spacer without replacing unchanged visible rows', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(20);
    const list = document.createElement('ul');
    document.body.append(list);
    const rows: HtmlStruct[] = Array.from({ length: 250 }, (_, i) => ({ tagName: 'li', props: { textContent: `Item ${i}` } }));
    class TestVirtualScroll extends VirtualScroll {
      render() {
        this.initDOM(this.rows);
      }
    }
    const scroll = new TestVirtualScroll({ rows, contentEl: list, scrollEl: list, callback: vi.fn() });
    try {
      const first = list.firstElementChild;
      expect(list.querySelector<HTMLElement>('.virtual-scroll-bottom')?.style.height).toBe('1000px');
      rows.push(...Array.from({ length: 50 }, (_, i) => ({ tagName: 'li' as const, props: { textContent: `Added ${i}` } })));
      scroll.render();
      expect(list.firstElementChild).toBe(first);
      expect(list.querySelector<HTMLElement>('.virtual-scroll-bottom')?.style.height).toBe('2000px');
      rows.length = 200;
      scroll.render();
      expect(list.firstElementChild).toBe(first);
      expect(list.querySelector('.virtual-scroll-bottom')).toBeNull();
      rows.push({ tagName: 'li', props: { textContent: 'New' } });
      scroll.render();
      expect(list.firstElementChild).toBe(first);
      expect(list.querySelector<HTMLElement>('.virtual-scroll-bottom')?.style.height).toBe('20px');
    } finally {
      scroll.destroy();
    }
  });

  it('clears old rows when resetting to an empty list and renders subsequent data', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(20);
    const list = document.createElement('ul');
    document.body.append(list);
    const scroll = new VirtualScroll({
      rows: [{ tagName: 'li', props: { textContent: 'Old' } }],
      contentEl: list,
      scrollEl: list,
      callback: vi.fn(),
    });
    try {
      scroll.reset([]);
      expect(list.children).toHaveLength(0);
      expect(scroll.dataStart).toBe(0);
      expect(scroll.dataEnd).toBe(0);
      scroll.reset([{ tagName: 'li', props: { textContent: 'New' } }]);
      expect(list.textContent).toBe('New');
    } finally {
      scroll.destroy();
    }
  });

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
