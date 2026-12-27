export const SECRET_ANIMATION_SEEN_STORAGE_KEY = 'necoz-secret-animation-seen';
export const SECRET_ANIMATION_SPEED_MULTIPLIER = 3;

export const getSecretAnimationSpeedMultiplier = () => {
  try {
    return window.localStorage.getItem(SECRET_ANIMATION_SEEN_STORAGE_KEY) === 'true'
      ? SECRET_ANIMATION_SPEED_MULTIPLIER
      : 1;
  } catch {
    return 1;
  }
};

export const markSecretAnimationSeen = () => {
  try {
    window.localStorage.setItem(SECRET_ANIMATION_SEEN_STORAGE_KEY, 'true');
  } catch {
    /* Keep the default animation speed when storage is blocked. */
  }
};
