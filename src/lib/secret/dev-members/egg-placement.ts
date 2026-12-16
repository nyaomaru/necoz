import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

/**
 * Egg flock on the lounge floor trapezoid (from secret-lounge-christmas art).
 * Front of the room = low bottom%; back wall base ≈ mid-20%s.
 * Horizontal span narrows toward the back so the group reads in perspective.
 */
export const EGG_FLOOR = {
  frontBottom: 3.5,
  backBottom: 19.5,
  frontLeftMin: 18,
  frontLeftMax: 86,
  backLeftMin: 30,
  backLeftMax: 74,
  frontScale: 1,
  backScale: 0.68,
} as const;

type EggSlot = {
  depth: number;
  slot: number;
  slotsInRow: number;
};

/** Deterministic perspective placements for mode-1 eggs. */
export function placeLoungeEggs(ids: readonly string[]): LoungeMemberPlacement[] {
  const slots = buildPerspectiveSlots(ids.length);

  return ids.map((id, index) => {
    const slot = slots[index] ?? { depth: 1, slot: 0, slotsInRow: 1 };
    return placeEggInSlot(id, slot);
  });
}

export function placeLoungeEgg(id: string, index: number, total: number): LoungeMemberPlacement {
  const slots = buildPerspectiveSlots(total);
  return placeEggInSlot(id, slots[index] ?? { depth: 1, slot: 0, slotsInRow: 1 });
}

function placeEggInSlot(id: string, slot: EggSlot): LoungeMemberPlacement {
  const { depth, slot: slotIndex, slotsInRow } = slot;
  const leftMin = lerp(EGG_FLOOR.frontLeftMin, EGG_FLOOR.backLeftMin, depth);
  const leftMax = lerp(EGG_FLOOR.frontLeftMax, EGG_FLOOR.backLeftMax, depth);
  const bottomBase = lerp(EGG_FLOOR.frontBottom, EGG_FLOOR.backBottom, depth);
  const scale = lerp(EGG_FLOOR.frontScale, EGG_FLOOR.backScale, depth);

  const span = leftMax - leftMin;
  const t = slotsInRow <= 1 ? 0.5 : slotIndex / (slotsInRow - 1);
  // Slight arc: middle of each row sits a touch further back than the sides.
  const arc = Math.sin(t * Math.PI) * 0.7;
  const jitterX = ((hashByte(id, 0) % 21) - 10) / 10;
  const jitterY = ((hashByte(id, 1) % 17) - 8) / 12;

  const left = leftMin + t * span + jitterX;
  const bottom = bottomBase + arc + jitterY;

  return {
    left: `${clamp(left, EGG_FLOOR.backLeftMin - 2, EGG_FLOOR.frontLeftMax + 2).toFixed(2)}%`,
    bottom: Number(
      clamp(bottom, EGG_FLOOR.frontBottom - 0.5, EGG_FLOOR.backBottom + 1.5).toFixed(2),
    ),
    scale: Number(scale.toFixed(3)),
    zIndex: loungeFloorZIndex(bottom),
  };
}

/**
 * Front rows are wider; back rows taper — not a square grid.
 * Example for 32: 8,7,6,5,4,2
 */
export function buildPerspectiveSlots(count: number): EggSlot[] {
  if (count <= 0) return [];

  const rows: number[] = [];
  let remaining = count;
  let rowSize = Math.max(3, Math.ceil(Math.sqrt(count) + 2));

  while (remaining > 0) {
    const next = Math.min(remaining, rowSize);
    rows.push(next);
    remaining -= next;
    rowSize = Math.max(2, rowSize - 1);
  }

  const slots: EggSlot[] = [];
  const last = Math.max(rows.length - 1, 1);

  rows.forEach((slotsInRow, rowIndex) => {
    const depth = rows.length === 1 ? 0 : rowIndex / last;
    for (let slot = 0; slot < slotsInRow; slot += 1) {
      slots.push({ depth, slot, slotsInRow });
    }
  });

  return slots;
}

function hashByte(id: string, salt: number): number {
  let hash = 2166136261 ^ salt;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
