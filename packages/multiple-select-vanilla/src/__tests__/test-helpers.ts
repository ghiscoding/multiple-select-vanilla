import { vi } from 'vitest';

const propertyRestorers: Array<() => void> = [];

export function mockScrollIntoView(target: object) {
  const originalDescriptor = Object.getOwnPropertyDescriptor(target, 'scrollIntoView');
  Object.defineProperty(target, 'scrollIntoView', { configurable: true, writable: true, value: vi.fn() });
  propertyRestorers.push(() => {
    if (originalDescriptor) {
      Object.defineProperty(target, 'scrollIntoView', originalDescriptor);
    } else {
      Reflect.deleteProperty(target, 'scrollIntoView');
    }
  });
}

export function cleanupTestDOM() {
  for (const restoreProperty of propertyRestorers.splice(0).reverse()) {
    restoreProperty();
  }
  document.body.replaceChildren();
}
