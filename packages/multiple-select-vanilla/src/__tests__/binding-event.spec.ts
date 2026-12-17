// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { BindingEventService } from '../services/binding-event.service.js';

describe('BindingEventService', () => {
  it('binds multiple events and elements, then removes a selected group', () => {
    document.body.innerHTML = '<button></button><button></button>';
    const buttons = document.querySelectorAll('button');
    const service = new BindingEventService();
    const listener = vi.fn();
    service.bind(buttons, ['click', 'focus'], listener, true, 'controls');
    buttons[0].click();
    buttons[1].dispatchEvent(new Event('focus'));
    expect(listener).toHaveBeenCalledTimes(2);
    expect(service.hasBinding(buttons[0], ['focus', 'blur'])).toBe(true);
    service.unbindAll('controls');
    buttons[0].click();
    expect(listener).toHaveBeenCalledTimes(2);
    expect(service.hasBinding(buttons[0])).toBe(false);
  });

  it('tracks distinct listeners and supports removal by callback and capture', () => {
    const button = document.createElement('button');
    const service = new BindingEventService();
    const first = vi.fn();
    const second = vi.fn();
    service.bind(button, 'click', first, { capture: true });
    service.bind(button, 'click', second);
    service.unbind(button, 'click', first);
    button.click();
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
    expect(service.hasBinding(button, 'click')).toBe(true);
    service.dispose();
    button.click();
    expect(second).toHaveBeenCalledOnce();
  });

  it('unbinds matching events from a node list while retaining other bindings', () => {
    document.body.innerHTML = '<button class="target"></button><button class="target"></button><button></button>';
    const buttons = document.querySelectorAll('button');
    const targets = document.querySelectorAll<HTMLButtonElement>('.target');
    const service = new BindingEventService();
    const removed = vi.fn();
    const retained = vi.fn();
    service.bind(buttons, ['click', 'focus'], removed, { capture: true });
    service.bind(buttons, 'click', retained);

    service.unbind(targets, ['click'], removed);
    for (const button of buttons) {
      button.click();
      button.dispatchEvent(new Event('focus'));
    }
    expect(removed).toHaveBeenCalledTimes(4);
    expect(retained).toHaveBeenCalledTimes(3);
    expect(service.hasBinding(targets[0], 'focus')).toBe(true);
    expect(service.hasBinding(targets[1], 'click')).toBe(true);

    service.unbind(targets);
    expect(service.hasBinding(targets[0])).toBe(false);
    expect(service.hasBinding(targets[1])).toBe(false);
    expect(service.hasBinding(buttons[2], 'click')).toBe(true);
    service.dispose();
  });

  it('enforces distinct events and respects changes to the exposed binding list', () => {
    const button = document.createElement('button');
    const service = new BindingEventService({ distinctEvent: true });
    const first = vi.fn();
    const second = vi.fn();
    service.bind(button, 'click', first);
    service.bind(button, 'click', second);
    button.click();
    expect(first).toHaveBeenCalledOnce();
    expect(second).not.toHaveBeenCalled();
    expect(service.boundedEvents).toHaveLength(1);
    expect(service.hasBinding(button, 'click')).toBe(true);
    service.unbind(button);
    expect(service.hasBinding(button)).toBe(false);
    service.unbind();
  });

  it('supports binding new controls after disposal', () => {
    const firstButton = document.createElement('button');
    const secondButton = document.createElement('button');
    const service = new BindingEventService();
    const first = vi.fn();
    const second = vi.fn();
    service.bind(firstButton, 'click', first);
    service.dispose();
    service.bind(secondButton, 'click', second);
    firstButton.click();
    secondButton.click();
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
    service.dispose();
    secondButton.click();
    expect(second).toHaveBeenCalledOnce();
  });
});
