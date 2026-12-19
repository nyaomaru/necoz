import {
  MEMBER_MODE,
  type DevMember,
  type EggVariant,
  type MemberVisual,
} from '~/lib/secret/dev-members/types';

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

const SPECIAL_CAT_NAMES = ['earl-gray', 'fire', 'ninja', 'passion', 'quantum', 'whale'] as const;

export const MINI_CAT_VARIANTS = SPECIAL_CAT_NAMES.map((name) => ({
  src: `/assets/icons/cats/special/${name}_mini.png`,
  width: 625,
  height: 415,
}));

export const SPECIAL_CAT_VARIANTS = SPECIAL_CAT_NAMES.map((name) => ({
  src: `/assets/icons/cats/special/${name}_cat.png`,
  width: 585,
  height: 440,
}));

const JOHN_PAUSE = '/assets/icons/cats/john_pause.png';

const JOHN_VISUAL: MemberVisual = {
  kind: 'animated',
  src: '/assets/icons/cats/special/john.gif',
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

function staticVisual(variant: { src: string; width: number; height: number }): MemberVisual {
  return {
    kind: 'static',
    src: variant.src,
    iconSrc: variant.src,
    width: variant.width,
    height: variant.height,
  };
}

/**
 * Mode → character visual mapping.
 * Mini cats use the special mini sprites; special cats use the matching native sprites.
 * Named members still have no assets. Returning null means the member is data-only until mapped.
 */
export function resolveMemberVisual(
  member: Pick<DevMember, 'id' | 'mode' | 'egg'>,
): MemberVisual | null {
  switch (member.mode) {
    case MEMBER_MODE.EGG: {
      const variant = member.egg ?? 'egg';
      return EGG_VISUALS[variant] ?? EGG_VISUALS.egg;
    }
    case MEMBER_MODE.BEAN_CAT: {
      const variant = BEAN_CAT_VARIANTS[pickVariantIndex(member.id, BEAN_CAT_VARIANTS.length)]!;
      return staticVisual(variant);
    }
    case MEMBER_MODE.MINI_CAT: {
      const variant = MINI_CAT_VARIANTS[pickVariantIndex(member.id, MINI_CAT_VARIANTS.length)]!;
      return staticVisual(variant);
    }
    case MEMBER_MODE.SPECIAL_CAT: {
      const variant =
        SPECIAL_CAT_VARIANTS[pickVariantIndex(member.id, SPECIAL_CAT_VARIANTS.length)]!;
      return staticVisual(variant);
    }
    case MEMBER_MODE.NAMED:
      return null;
    case MEMBER_MODE.JOHN:
      return JOHN_VISUAL;
    default:
      return null;
  }
}
