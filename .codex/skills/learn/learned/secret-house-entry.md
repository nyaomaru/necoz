# Secret House Entry Layers

**Captured:** 2026-11-24
**Context:** Responsive secret-page house entrance and character animation.
**Tags:** astro, typescript, animation, accessibility, responsive

## Problem

The house artwork has separate closed, open, and foreground images. Drawing the whole open house above Nyaomaru hides the character before it reaches the doorway; drawing it all behind the character prevents the doorway from masking the character on entry.

## Solution

- Keep the closed and open house images behind the walker and place the open-door screen in a separate foreground layer.
- Align the images by their bottom-right edges and preserve their different intrinsic widths at a shared height.
- Stop the walker partially overlapping the closed doorway, then show the open house and foreground screen for 1.75 seconds. Move into the doorway and hold briefly before hiding the walker and returning to the closed image. Calculate both durations from the previous stop and starting points so changing those positions preserves both speeds across viewport widths.
- Start the one-shot entry one second after the house becomes visible, waiting for the transition loading visual when present. Once entry finishes, dispatch `necoz:secret-house-entered` so the focus overlay can reveal the room. Skip motion for reduced-motion preferences.
- Use responsive `picture` sources for the phone house, screen, fence, and walker. Keep the phone and desktop stop and entry coordinates in sync with the corresponding measurements in the animation controller.

## Related Files

- `src/components/secret/SecretHouse.astro`
- `src/lib/secret-focus/secret-house.ts`
- `src/pages/secret.astro`
