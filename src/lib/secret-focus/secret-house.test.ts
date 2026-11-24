import { afterEach, describe, expect, it, vi } from 'vitest';
import { setupSecretHouse } from './secret-house';

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('secret house entry', () => {
  it('starts on a downward wheel and closes the house when the walker finishes', () => {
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
    expect(scene.dataset.state).toBe('walking');
    expect(door.disabled).toBe(true);

    const event = new Event('animationend');
    Object.defineProperty(event, 'animationName', { value: 'walk-to-house' });
    walker.dispatchEvent(event);
    expect(scene.dataset.state).toBe('entered');
  });
});
