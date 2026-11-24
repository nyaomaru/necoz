import { BREAKPOINT_PIXELS } from '~/styles/breakpoints.mjs';

export const setupSecretHouse = () => {
  const scene = document.querySelector<HTMLElement>('[data-secret-house]');
  const door = scene?.querySelector<HTMLButtonElement>('[data-house-door]');
  const walker = scene?.querySelector<HTMLImageElement>('[data-house-walker]');

  if (!scene || !door || !walker) return;

  const enterHouse = () => {
    if (scene.dataset.state || window.innerWidth <= BREAKPOINT_PIXELS.phone) return;
    if (document.querySelector('[data-secret-focus-overlay].is-active')) return;

    door.disabled = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      scene.dataset.state = 'entered';
      return;
    }
    scene.dataset.state = 'walking';
  };

  door.addEventListener('click', enterHouse);
  window.addEventListener(
    'wheel',
    (event) => {
      if (event.deltaY > 0) enterHouse();
    },
    { passive: true },
  );
  window.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (
      event.target instanceof HTMLElement &&
      event.target.closest('a, button, input, textarea, select')
    )
      return;
    if (['ArrowDown', 'PageDown', ' '].includes(event.key)) {
      enterHouse();
    }
  });
  walker.addEventListener('animationend', (event) => {
    if (event.animationName === 'walk-to-house') scene.dataset.state = 'entered';
  });
};
