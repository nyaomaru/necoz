import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

const COLS = 8;
const LEFT_MIN = 10;
const LEFT_SPAN = 72;
const BOTTOM_MIN = 6;
const ROW_STEP = 7;

/** Deterministic lounge floor placement for members that have visuals. */
export function placeLoungeMember(id: string, index: number): LoungeMemberPlacement {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const jitterX = ((hashByte(id, 0) % 21) - 10) / 10;
  const jitterY = ((hashByte(id, 1) % 17) - 8) / 10;
  const left = LEFT_MIN + (col / Math.max(COLS - 1, 1)) * LEFT_SPAN + jitterX;
  const bottom = BOTTOM_MIN + row * ROW_STEP + jitterY;

  return {
    left: `${clamp(left, 4, 88).toFixed(2)}%`,
    bottom: Number(clamp(bottom, 4, 48).toFixed(2)),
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
