import type { DevMember, EggVariant, MemberVisual } from '~/lib/secret/dev-members/types';

const EGG_PAUSE = '/assets/icons/cats/egg_pause.png';

const EGG_VISUALS: Record<EggVariant, MemberVisual> = {
  egg: {
    kind: 'animated',
    src: '/assets/icons/cats/egg_gif.gif',
    pauseSrc: EGG_PAUSE,
    iconSrc: EGG_PAUSE,
    width: 280,
    height: 215,
  },
  'egg-01': {
    kind: 'animated',
    src: '/assets/icons/cats/egg-01_gif.gif',
    pauseSrc: EGG_PAUSE,
    iconSrc: EGG_PAUSE,
    width: 280,
    height: 215,
  },
  'egg-02': {
    kind: 'animated',
    src: '/assets/icons/cats/egg-02_gif.gif',
    pauseSrc: EGG_PAUSE,
    iconSrc: EGG_PAUSE,
    width: 280,
    height: 215,
  },
  'egg-03': {
    kind: 'animated',
    src: '/assets/icons/cats/egg-03_gif.gif',
    pauseSrc: EGG_PAUSE,
    iconSrc: EGG_PAUSE,
    width: 280,
    height: 215,
  },
};

const BEAN_CAT_VARIANTS = [
  { src: '/assets/icons/cats/bean-cat_01.png', width: 245, height: 125 },
  { src: '/assets/icons/cats/bean-cat_02.png', width: 235, height: 150 },
  { src: '/assets/icons/cats/bean-cat_03.png', width: 285, height: 135 },
  { src: '/assets/icons/cats/bean-cat_04.png', width: 230, height: 130 },
] as const;

const JOHN_PAUSE = '/assets/icons/cats/john_pause.png';

const JOHN_VISUAL: MemberVisual = {
  kind: 'animated',
  src: '/assets/icons/cats/john_gif.gif',
  pauseSrc: JOHN_PAUSE,
  iconSrc: JOHN_PAUSE,
  width: 505,
  height: 560,
};

/** Stable 0..n-1 pick from a member id (SSR-safe “random”). */
export function pickVariantIndex(id: string, variantCount: number): number {
  if (variantCount <= 0) return 0;
  let hash = 2166136261;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % variantCount;
}

/**
 * Mode → character visual mapping.
 * Maintainer: add cases for modes 3–5 here when assets are ready.
 * Returning null means the member is data-only until mapped.
 */
export function resolveMemberVisual(
  member: Pick<DevMember, 'id' | 'mode' | 'egg'>,
): MemberVisual | null {
  switch (member.mode) {
    case 1: {
      const variant = member.egg ?? 'egg';
      return EGG_VISUALS[variant] ?? EGG_VISUALS.egg;
    }
    case 2: {
      const variant = BEAN_CAT_VARIANTS[pickVariantIndex(member.id, BEAN_CAT_VARIANTS.length)]!;
      return {
        kind: 'static',
        src: variant.src,
        iconSrc: variant.src,
        width: variant.width,
        height: variant.height,
      };
    }
    case 3:
    case 4:
    case 5:
      return null;
    case 6:
      return JOHN_VISUAL;
    default:
      return null;
  }
}
