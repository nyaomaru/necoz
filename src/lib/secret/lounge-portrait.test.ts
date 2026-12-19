import { describe, expect, it } from 'vitest';

import {
  LOUNGE_PORTRAIT_CHANCE,
  LOUNGE_PORTRAIT_HREF,
  shouldShowLoungePortrait,
} from '~/lib/secret/lounge-portrait';

describe('lounge portrait light roll', () => {
  it('shows the portrait only under a 1/10 roll', () => {
    expect(LOUNGE_PORTRAIT_CHANCE).toBe(0.1);
    expect(shouldShowLoungePortrait(() => 0)).toBe(true);
    expect(shouldShowLoungePortrait(() => 0.099)).toBe(true);
    expect(shouldShowLoungePortrait(() => 0.1)).toBe(false);
    expect(shouldShowLoungePortrait(() => 0.9)).toBe(false);
  });

  it('links the portrait to nyaomaru on GitHub', () => {
    expect(LOUNGE_PORTRAIT_HREF).toBe('https://github.com/nyaomaru');
  });
});
