import { getSecretAnimationSpeedMultiplier } from '~/lib/secret-focus/secret-animation-speed';

const TYPEWRITER_INTERVAL_MS = 10;

export function createProjectTypewriter(container: HTMLElement) {
  const typed = container.querySelector('[data-project-typed]');
  const pending = container.querySelector('[data-project-pending]');
  if (!typed || !pending) return;

  const characters = Array.from(typed.textContent ?? '');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timer: number | undefined;

  const render = (count: number) => {
    typed.textContent = characters.slice(0, count).join('');
    pending.textContent = characters.slice(count).join('');
  };

  const finish = () => {
    window.clearInterval(timer);
    timer = undefined;
    render(characters.length);
  };

  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) finish();
  });

  return {
    start() {
      finish();
      if (reducedMotion.matches || characters.length === 0) return;

      let count = 0;
      render(count);
      timer = window.setInterval(
        () => {
          count += 1;
          if (count === characters.length) {
            finish();
            return;
          }
          render(count);
        },
        Math.max(1, TYPEWRITER_INTERVAL_MS / getSecretAnimationSpeedMultiplier()),
      );
    },
    finish,
  };
}
