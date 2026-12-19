/** Chance that turning the lounge light back on reveals the portrait. */
export const LOUNGE_PORTRAIT_CHANCE = 0.1;

export const LOUNGE_PORTRAIT_HREF = 'https://github.com/nyaomaru';

export const LOUNGE_PORTRAIT_SRC = '/assets/icons/secrets/lounge/nyaomaru_portrait.png';

/** True when this light-on roll should show the lounge portrait. */
export function shouldShowLoungePortrait(random: () => number = Math.random): boolean {
  return random() < LOUNGE_PORTRAIT_CHANCE;
}
