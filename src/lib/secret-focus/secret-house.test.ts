import { afterEach, describe, expect, it, vi } from 'vitest';
import { getEntryDuration, setupSecretHouse } from './secret-house';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('secret house entry', () => {
  it('approaches, holds the open door for two seconds, then enters', () => {
    vi.useFakeTimers();
    document.body.innerHTML =
      '<div data-secret-house><button data-house-door></button><img data-house-walker></div>';
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false })),
    );
    const scene = document.querySelector<HTMLElement>('[data-secret-house]')!;
    const walker = document.querySelector<HTMLImageElement>('[data-house-walker]')!;
    const door = document.querySelector<HTMLButtonElement>('[data-house-door]')!;
    setupSecretHouse();

    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 1 }));
    expect(scene.dataset.state).toBe('approach');
    expect(door.disabled).toBe(true);

    const event = new Event('animationend');
    Object.defineProperty(event, 'animationName', { value: 'approach-house' });
    walker.dispatchEvent(event);
    expect(scene.dataset.state).toBe('open');
    vi.advanceTimersByTime(1999);
    expect(scene.dataset.state).toBe('open');
    vi.advanceTimersByTime(1);
    expect(scene.dataset.state).toBe('enter');

    const enterEvent = new Event('animationend');
    Object.defineProperty(enterEvent, 'animationName', { value: 'enter-house' });
    walker.dispatchEvent(enterEvent);
    expect(scene.dataset.state).toBe('entered');
  });

  it('uses twice the approach speed while entering', () => {
    expect(getEntryDuration(300, 100)).toBe(500);
  });
});
