# Secret House Entry Layers

**Captured:** 2026-11-24
**Context:** Desktop secret-page house entrance and character animation.
**Tags:** astro, typescript, animation, accessibility

## Problem

The house artwork has separate closed, open, and foreground images. Drawing the whole open house above Nyaomaru hides the character before it reaches the doorway; drawing it all behind the character prevents the doorway from masking the character on entry.

## Solution

- Keep the closed and open house images behind the walker and place the open-door screen in a separate foreground layer.
- Align the images by their bottom-right edges and preserve their different intrinsic widths at a shared height.
- Stop the walker two rem before the doorway, then show the open house and foreground screen for two seconds. Move into the doorway at twice the approach speed, then hide the walker and return to the closed image. Derive the entry duration from the two distances so the speed ratio survives different viewport widths.
- Trigger the same one-shot entry from the house button or a downward wheel gesture, and skip the motion for reduced-motion preferences. Keep the focus iris overlay from triggering entry while it is active.
- The current house scene is desktop-only; the existing phone scene has its own layout.

## Related Files

- `src/components/secret/SecretHouse.astro`
- `src/lib/secret-focus/secret-house.ts`
- `src/pages/secret.astro`
