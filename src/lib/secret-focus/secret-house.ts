import { BREAKPOINT_PIXELS } from '~/styles/breakpoints.mjs';

const APPROACH_DURATION_MS = 3000;
const OPEN_DURATION_MS = 2000;

export const getEntryDuration = (approachDistance: number, entryDistance: number) =>
  approachDistance > 0 ? (APPROACH_DURATION_MS * entryDistance) / approachDistance / 2 : 0;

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
    const sceneRect = scene.getBoundingClientRect();
    const walkerRect = walker.getBoundingClientRect();
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const entryX = sceneRect.width * 0.76;
    const approachX = sceneRect.width * 0.724 - 2 * rem - sceneRect.width * 0.039;
    const approachDistance = Math.max(0, approachX - (walkerRect.left - sceneRect.left));
    const entryDistance = entryX - approachX;
    scene.style.setProperty(
      '--house-entry-duration',
      `${getEntryDuration(approachDistance, entryDistance)}ms`,
    );
    scene.dataset.state = 'approach';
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
    if (event.animationName === 'approach-house' && scene.dataset.state === 'approach') {
      scene.dataset.state = 'open';
      window.setTimeout(() => {
        if (scene.dataset.state === 'open') scene.dataset.state = 'enter';
      }, OPEN_DURATION_MS);
    } else if (event.animationName === 'enter-house' && scene.dataset.state === 'enter') {
      scene.dataset.state = 'entered';
    }
  });
};
