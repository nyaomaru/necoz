import { afterEach, describe, expect, it, vi } from 'vitest';
import { getApproachDuration, getEntryDuration, setupSecretHouse } from './secret-house';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  delete document.documentElement.dataset.secretFocus;
  document.body.innerHTML = '';
});

describe('secret house entry', () => {
  it('starts one second after the scene is ready, then enters the room', () => {
    vi.useFakeTimers();
    document.body.innerHTML =
      '<div data-secret-house><button data-house-door></button><img data-house-walker></div>';
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false })),
    );
    const scene = document.querySelector<HTMLElement>('[data-secret-house]')!;
    const walker = document.querySelector<HTMLImageElement>('[data-house-walker]')!;
    const entered = vi.fn();
    window.addEventListener('necoz:secret-house-entered', entered, { once: true });
    setupSecretHouse();

    vi.advanceTimersByTime(999);
    expect(scene.dataset.state).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(scene.dataset.state).toBe('approach');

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
    expect(entered).not.toHaveBeenCalled();
    vi.advanceTimersByTime(499);
    expect(entered).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(entered).toHaveBeenCalledOnce();
  });

  it('preserves movement speeds when the approach distance grows', () => {
    expect(getApproachDuration(450, 300)).toBe(1500);
    expect(getEntryDuration(300, 100)).toBe(250);
  });

  it('waits for loading to finish before starting on a phone', () => {
    vi.useFakeTimers();
    document.documentElement.dataset.secretFocus = 'loading';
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
    vi.spyOn(walker, 'getBoundingClientRect').mockReturnValue({ left: 68.25 } as DOMRect);
    setupSecretHouse();

    vi.advanceTimersByTime(2000);
    expect(scene.dataset.state).toBeUndefined();
    delete document.documentElement.dataset.secretFocus;
    window.dispatchEvent(new Event('necoz:secret-house-ready'));
    vi.advanceTimersByTime(1000);
    expect(scene.dataset.state).toBe('approach');
    const approachDistance = 390 * (0.58 - 0.095) - 32 - 35.1;
    const newApproachDistance = 390 * 0.61 - 68.25;
    expect(parseFloat(scene.style.getPropertyValue('--house-approach-duration'))).toBeCloseTo(
      getApproachDuration(newApproachDistance, approachDistance) / 1.5,
    );
    const entryDistance = 390 * (0.673 - 0.61) + 8;
    expect(parseFloat(scene.style.getPropertyValue('--house-entry-duration'))).toBeCloseTo(
      getEntryDuration(approachDistance, entryDistance) / 1.5,
    );
  });
});
