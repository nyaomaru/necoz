import { BREAKPOINT_PIXELS } from '~/styles/breakpoints.mjs';

const APPROACH_DURATION_MS = 1500;
const OPEN_DURATION_MS = 1750;
const INSIDE_DURATION_MS = 500;
const PHONE_SPEED_MULTIPLIER = 1.5;

export const getApproachDuration = (distance: number, previousDistance: number) =>
  previousDistance > 0 ? (1000 * distance) / previousDistance : 1000;

export const getEntryDuration = (approachDistance: number, entryDistance: number) =>
  approachDistance > 0 ? (APPROACH_DURATION_MS * entryDistance) / approachDistance / 2 : 0;

export const setupSecretHouse = () => {
  const scene = document.querySelector<HTMLElement>('[data-secret-house]');
  const door = scene?.querySelector<HTMLButtonElement>('[data-house-door]');
  const walker = scene?.querySelector<HTMLImageElement>('[data-house-walker]');

  if (!scene || !door || !walker) return;

  const enterHouse = () => {
    if (scene.dataset.state) return;
    if (document.querySelector('[data-secret-focus-overlay].is-active')) return;

    door.disabled = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      scene.dataset.state = 'entered';
      return;
    }
    const sceneRect = scene.getBoundingClientRect();
    const walkerRect = walker.getBoundingClientRect();
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const isPhone = window.innerWidth <= BREAKPOINT_PIXELS.phone;
    const entryX = sceneRect.width * (isPhone ? 0.688 : 0.76) + 2 * rem;
    const approachX = sceneRect.width * (isPhone ? 0.625 : 0.74);
    const approachDistance = Math.max(0, approachX - (walkerRect.left - sceneRect.left));
    const previousStopX = sceneRect.width * (isPhone ? 0.58 - 0.095 : 0.724 - 0.039) - 2 * rem;
    const previousStartX = walkerRect.left - sceneRect.left + (isPhone ? 0 : 15 * rem);
    const previousApproachDistance = Math.max(0, previousStopX - previousStartX);
    const entryDistance = entryX - approachX;
    const speedMultiplier = isPhone ? PHONE_SPEED_MULTIPLIER : 1;
    scene.style.setProperty(
      '--house-approach-duration',
      `${getApproachDuration(approachDistance, previousApproachDistance) / speedMultiplier}ms`,
    );
    scene.style.setProperty(
      '--house-entry-duration',
      `${getEntryDuration(previousApproachDistance, entryDistance) / speedMultiplier}ms`,
    );
    scene.dataset.state = 'approach';
  };

  door.addEventListener('click', enterHouse);
  let touchStartY: number | null = null;
  window.addEventListener(
    'touchstart',
    (event) => {
      if (
        window.innerWidth > BREAKPOINT_PIXELS.phone ||
        event.touches.length !== 1 ||
        (event.target instanceof Element &&
          event.target.closest('a, button, input, textarea, select'))
      ) {
        touchStartY = null;
        return;
      }
      touchStartY = event.touches[0].clientY;
    },
    { passive: true },
  );
  window.addEventListener(
    'touchend',
    (event) => {
      if (
        touchStartY !== null &&
        event.changedTouches[0] &&
        touchStartY - event.changedTouches[0].clientY >= 30
      ) {
        enterHouse();
      }
      touchStartY = null;
    },
    { passive: true },
  );
  window.addEventListener(
    'touchcancel',
    () => {
      touchStartY = null;
    },
    { passive: true },
  );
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
      scene.dataset.state = 'inside';
      window.setTimeout(() => {
        if (scene.dataset.state === 'inside') scene.dataset.state = 'entered';
      }, INSIDE_DURATION_MS);
    }
  });
};
