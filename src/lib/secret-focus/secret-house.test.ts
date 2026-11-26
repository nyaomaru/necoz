import { afterEach, describe, expect, it, vi } from 'vitest';
import { getApproachDuration, getEntryDuration, setupSecretHouse } from './secret-house';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('secret house entry', () => {
  it('approaches, holds the open door for 1.75 seconds, then enters', () => {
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
    vi.advanceTimersByTime(1749);
    expect(scene.dataset.state).toBe('open');
    vi.advanceTimersByTime(1);
    expect(scene.dataset.state).toBe('enter');

    const enterEvent = new Event('animationend');
    Object.defineProperty(enterEvent, 'animationName', { value: 'enter-house' });
    walker.dispatchEvent(enterEvent);
    expect(scene.dataset.state).toBe('inside');
    vi.advanceTimersByTime(499);
    expect(scene.dataset.state).toBe('inside');
    vi.advanceTimersByTime(1);
    expect(scene.dataset.state).toBe('entered');
  });

  it('preserves movement speeds when the approach distance grows', () => {
    expect(getApproachDuration(450, 300)).toBe(1500);
    expect(getEntryDuration(300, 100)).toBe(250);
  });

  it('starts a phone entry on an upward swipe, but not a tap', () => {
    document.body.innerHTML =
      '<div data-secret-house><button data-house-door></button><img data-house-walker></div>';
    vi.stubGlobal('innerWidth', 390);
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false })),
    );
    const scene = document.querySelector<HTMLElement>('[data-secret-house]')!;
    const walker = document.querySelector<HTMLImageElement>('[data-house-walker]')!;
    vi.spyOn(scene, 'getBoundingClientRect').mockReturnValue({ width: 390, left: 0 } as DOMRect);
    vi.spyOn(walker, 'getBoundingClientRect').mockReturnValue({ left: 35.1 } as DOMRect);
    setupSecretHouse();

    const touch = (type: string, key: string, y: number) => {
      const event = new Event(type);
      Object.defineProperty(event, key, { value: [{ clientY: y }] });
      window.dispatchEvent(event);
    };
    touch('touchstart', 'touches', 300);
    touch('touchend', 'changedTouches', 290);
    expect(scene.dataset.state).toBeUndefined();
    touch('touchstart', 'touches', 300);
    touch('touchend', 'changedTouches', 200);
    expect(scene.dataset.state).toBe('approach');
    const approachDistance = 390 * (0.58 - 0.095) - 32 - 35.1;
    const newApproachDistance = 390 * 0.625 - 35.1;
    expect(parseFloat(scene.style.getPropertyValue('--house-approach-duration'))).toBeCloseTo(
      getApproachDuration(newApproachDistance, approachDistance) / 1.5,
    );
    const entryDistance = 390 * (0.688 - 0.625) + 32;
    expect(parseFloat(scene.style.getPropertyValue('--house-entry-duration'))).toBeCloseTo(
      getEntryDuration(approachDistance, entryDistance) / 1.5,
    );
  });
});
