import {
  SECRET_ENTRY_CLOSED_VALUE,
  SECRET_ENTRY_STORAGE_KEY,
  SECRET_FOCUS_END_SIZE_PX,
  SECRET_FOCUS_IN_DURATION_MS,
  SECRET_FOCUS_OUT_DURATION_MS,
  SECRET_FOCUS_START_SIZE_PX,
  SECRET_LOADING_DURATION_MS,
  SECRET_OFFICE_PATH,
  SECRET_PAGE_PATH,
  getSecretFocusDuration,
  getSecretFocusSize,
} from '~/lib/secret-focus/focus-transition';
import {
  getSecretAnimationSpeedMultiplier,
  markSecretAnimationSeen,
} from '~/lib/secret-focus/secret-animation-speed';

const OVERLAY_SELECTOR = '[data-secret-focus-overlay]';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const readClosedEntry = () => {
  try {
    return sessionStorage.getItem(SECRET_ENTRY_STORAGE_KEY) === SECRET_ENTRY_CLOSED_VALUE;
  } catch {
    return false;
  }
};

const writeClosedEntry = () => {
  try {
    sessionStorage.setItem(SECRET_ENTRY_STORAGE_KEY, SECRET_ENTRY_CLOSED_VALUE);
  } catch {
    /* The secret page can still open directly when storage is blocked. */
  }
};

const clearClosedEntry = () => {
  try {
    sessionStorage.removeItem(SECRET_ENTRY_STORAGE_KEY);
  } catch {
    /* Nothing to clear when storage is blocked. */
  }
};

const setFocusSize = (overlay: HTMLElement, size: number) => {
  overlay.style.setProperty('--secret-focus-size', `${size}px`);
};

const wait = (durationMs: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, durationMs);
  });

const nextFrame = () =>
  new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });

const animateFocusSize = (overlay: HTMLElement, from: number, to: number, durationMs: number) =>
  new Promise<void>((resolve) => {
    const startedAt = performance.now();

    const step = (now: number) => {
      const elapsedMs = now - startedAt;

      setFocusSize(
        overlay,
        getSecretFocusSize({
          durationMs,
          elapsedMs,
          from,
          to,
        }),
      );

      if (elapsedMs >= getSecretFocusDuration(durationMs)) {
        setFocusSize(overlay, to);
        resolve();
        return;
      }

      window.requestAnimationFrame(step);
    };

    window.requestAnimationFrame(step);
  });

const showOverlay = (overlay: HTMLElement, size: number) => {
  setFocusSize(overlay, size);
  overlay.classList.add('is-active');
};

const hideOverlay = (overlay: HTMLElement) => {
  overlay.classList.remove('is-active', 'is-loading');
  document.documentElement.removeAttribute('data-secret-focus');
};

const runExit = async (overlay: HTMLElement) => {
  document.documentElement.setAttribute('data-scroll-locked', '');

  if (!prefersReducedMotion()) {
    showOverlay(overlay, SECRET_FOCUS_END_SIZE_PX);
    overlay.classList.add('is-loading');
  }

  writeClosedEntry();
  window.location.assign(overlay.dataset.secretFocusPath || SECRET_PAGE_PATH);
};

const runEnter = async (overlay: HTMLElement) => {
  if (!readClosedEntry() && document.documentElement.dataset.secretFocus !== 'loading') {
    window.dispatchEvent(new Event('necoz:secret-house-ready'));
    return;
  }

  if (prefersReducedMotion()) {
    clearClosedEntry();
    hideOverlay(overlay);
    window.dispatchEvent(new Event('necoz:secret-house-ready'));
    return;
  }

  showOverlay(overlay, SECRET_FOCUS_END_SIZE_PX);
  overlay.classList.add('is-loading');
  await wait(SECRET_LOADING_DURATION_MS / getSecretAnimationSpeedMultiplier());
  clearClosedEntry();
  hideOverlay(overlay);
  window.dispatchEvent(new Event('necoz:secret-house-ready'));
};

const runRoomTransition = async (overlay: HTMLElement) => {
  const house = document.querySelector<HTMLElement>('[data-secret-house-view]');
  const room = document.querySelector<HTMLElement>('[data-secret-room]');
  if (!house || !room) return;
  const speedMultiplier = getSecretAnimationSpeedMultiplier();

  if (!prefersReducedMotion()) {
    showOverlay(overlay, SECRET_FOCUS_START_SIZE_PX);
    await nextFrame();
    await animateFocusSize(
      overlay,
      SECRET_FOCUS_START_SIZE_PX,
      SECRET_FOCUS_END_SIZE_PX,
      SECRET_FOCUS_IN_DURATION_MS / speedMultiplier,
    );
  }

  house.hidden = true;
  room.hidden = false;
  window.history.replaceState(window.history.state, '', SECRET_OFFICE_PATH);
  document.title = 'Office | Secret | Necoz';
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) canonical.href = new URL(SECRET_OFFICE_PATH, canonical.href).href;

  if (!prefersReducedMotion()) {
    await nextFrame();
    await animateFocusSize(
      overlay,
      SECRET_FOCUS_END_SIZE_PX,
      SECRET_FOCUS_START_SIZE_PX,
      SECRET_FOCUS_OUT_DURATION_MS / speedMultiplier,
    );
  }
  hideOverlay(overlay);
  markSecretAnimationSeen();
};

export const setupSecretFocus = () => {
  const overlay = document.querySelector<HTMLElement>(OVERLAY_SELECTOR);

  if (!overlay || overlay.dataset.secretFocusReady === 'true') {
    return;
  }

  overlay.dataset.secretFocusReady = 'true';
  document.body.append(overlay);

  if (overlay.dataset.secretFocusMode === 'enter') {
    window.addEventListener(
      'necoz:secret-house-entered',
      () => {
        void runRoomTransition(overlay);
      },
      { once: true },
    );
    void runEnter(overlay);
    return;
  }

  window.addEventListener(
    'necoz:virtual-scroll-end',
    () => {
      void runExit(overlay);
    },
    { once: true },
  );
};
