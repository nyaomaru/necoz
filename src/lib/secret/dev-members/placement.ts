import { BEAN_CAT_BOUNDS } from '~/lib/secret/dev-members/bean-cat-wander';
import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

const COLS = 6;
const LEFT_SPAN = BEAN_CAT_BOUNDS.leftMax - BEAN_CAT_BOUNDS.leftMin;
const ROW_STEP = 9;

/** Deterministic lounge floor placement for non-egg members (e.g. mode 2 bean-cats). */
export function placeLoungeMember(id: string, index: number): LoungeMemberPlacement {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const jitterX = ((hashByte(id, 0) % 21) - 10) / 10;
  const jitterY = ((hashByte(id, 1) % 17) - 8) / 10;
  const left = BEAN_CAT_BOUNDS.leftMin + (col / Math.max(COLS - 1, 1)) * LEFT_SPAN + jitterX;
  const bottom = BEAN_CAT_BOUNDS.bottomMin + row * ROW_STEP + jitterY;

  return {
    left: `${clamp(left, BEAN_CAT_BOUNDS.leftMin, BEAN_CAT_BOUNDS.leftMax).toFixed(2)}%`,
    bottom: Number(clamp(bottom, BEAN_CAT_BOUNDS.bottomMin, BEAN_CAT_BOUNDS.bottomMax).toFixed(2)),
  };
}

function hashByte(id: string, salt: number): number {
  let hash = 2166136261 ^ salt;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
