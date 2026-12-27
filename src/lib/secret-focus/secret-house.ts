import { BREAKPOINT_PIXELS } from '~/styles/breakpoints.mjs';
import { getSecretAnimationSpeedMultiplier } from '~/lib/secret-focus/secret-animation-speed';

const APPROACH_DURATION_MS = 1500;
const OPEN_DURATION_MS = 1750;
const INSIDE_DURATION_MS = 500;
const CLOSED_DURATION_MS = 500;
const PHONE_SPEED_MULTIPLIER = 1.5;
const AUTO_START_DELAY_MS = 1000;

export const getApproachDuration = (distance: number, previousDistance: number) =>
  previousDistance > 0 ? (1000 * distance) / previousDistance : 1000;

export const getEntryDuration = (approachDistance: number, entryDistance: number) =>
  approachDistance > 0 ? (APPROACH_DURATION_MS * entryDistance) / approachDistance / 2 : 0;

export const setupSecretHouse = () => {
  const scene = document.querySelector<HTMLElement>('[data-secret-house]');
  const walker = scene?.querySelector<HTMLImageElement>('[data-house-walker]');

  if (!scene || !walker) return;

  const finishEntry = () => {
    scene.dataset.state = 'entered';
    window.setTimeout(() => {
      window.dispatchEvent(new Event('necoz:secret-house-entered'));
    }, CLOSED_DURATION_MS / getSecretAnimationSpeedMultiplier());
  };

  const enterHouse = () => {
    if (scene.dataset.state) return;
    if (document.querySelector('[data-secret-focus-overlay].is-active')) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishEntry();
      return;
    }
    const sceneRect = scene.getBoundingClientRect();
    const walkerRect = walker.getBoundingClientRect();
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const isPhone = window.innerWidth <= BREAKPOINT_PIXELS.phone;
    const entryX = sceneRect.width * (isPhone ? 0.673 : 0.76) + (isPhone ? 0.25 : 2) * rem;
    const approachX = sceneRect.width * (isPhone ? 0.61 : 0.74);
    const approachDistance = Math.max(0, approachX - (walkerRect.left - sceneRect.left));
    const previousStopX = sceneRect.width * (isPhone ? 0.58 - 0.095 : 0.724 - 0.039) - 2 * rem;
    const previousStartX =
      walkerRect.left - sceneRect.left + (isPhone ? -0.085 * sceneRect.width : 15 * rem);
    const previousApproachDistance = Math.max(0, previousStopX - previousStartX);
    const entryDistance = entryX - approachX;
    const speedMultiplier = isPhone ? PHONE_SPEED_MULTIPLIER : 1;
    const secretAnimationSpeedMultiplier = getSecretAnimationSpeedMultiplier();
    scene.style.setProperty(
      '--house-approach-duration',
      `${getApproachDuration(approachDistance, previousApproachDistance) / speedMultiplier / secretAnimationSpeedMultiplier}ms`,
    );
    scene.style.setProperty(
      '--house-entry-duration',
      `${getEntryDuration(previousApproachDistance, entryDistance) / speedMultiplier / secretAnimationSpeedMultiplier}ms`,
    );
    scene.dataset.state = 'approach';
  };

  let startScheduled = false;
  const scheduleEntry = () => {
    if (startScheduled) return;
    startScheduled = true;
    window.setTimeout(enterHouse, AUTO_START_DELAY_MS / getSecretAnimationSpeedMultiplier());
  };
  window.addEventListener('necoz:secret-house-ready', scheduleEntry, { once: true });
  if (
    document.documentElement.dataset.secretFocus !== 'loading' &&
    !document.querySelector('[data-secret-focus-overlay].is-active')
  ) {
    scheduleEntry();
  }
  walker.addEventListener('animationend', (event) => {
    if (event.animationName === 'approach-house' && scene.dataset.state === 'approach') {
      scene.dataset.state = 'open';
      window.setTimeout(() => {
        if (scene.dataset.state === 'open') scene.dataset.state = 'enter';
      }, OPEN_DURATION_MS / getSecretAnimationSpeedMultiplier());
    } else if (event.animationName === 'enter-house' && scene.dataset.state === 'enter') {
      scene.dataset.state = 'inside';
      window.setTimeout(() => {
        if (scene.dataset.state === 'inside') finishEntry();
      }, INSIDE_DURATION_MS / getSecretAnimationSpeedMultiplier());
    }
  });
};
