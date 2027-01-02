import {
  MEMBER_MODE,
  type DevMember,
  type EggVariant,
  type MemberVisual,
} from '~/lib/secret/dev-members/types';

const EGG_PAUSE = '/assets/icons/secrets/lounge/cats/egg_pause.png';

const EGG_VISUALS: Record<EggVariant, MemberVisual> = {
  egg: {
    kind: 'animated',
    src: '/assets/icons/secrets/lounge/cats/egg_gif.gif',
    pauseSrc: EGG_PAUSE,
    iconSrc: EGG_PAUSE,
    width: 280,
    height: 215,
  },
  'egg-01': {
    kind: 'animated',
    src: '/assets/icons/secrets/lounge/cats/firework-egg_01.gif',
    pauseSrc: EGG_PAUSE,
    iconSrc: '/assets/icons/secrets/lounge/cats/firework-egg_01.gif',
    width: 300,
    height: 350,
  },
  'egg-02': {
    kind: 'animated',
    src: '/assets/icons/secrets/lounge/cats/firework-egg_02.gif',
    pauseSrc: EGG_PAUSE,
    iconSrc: '/assets/icons/secrets/lounge/cats/firework-egg_02.gif',
    width: 300,
    height: 350,
  },
  'egg-03': {
    kind: 'animated',
    src: '/assets/icons/secrets/lounge/cats/egg-03_gif.gif',
    pauseSrc: EGG_PAUSE,
    iconSrc: EGG_PAUSE,
    width: 280,
    height: 215,
  },
  'hatching-egg': {
    kind: 'animated',
    src: '/assets/icons/secrets/lounge/cats/hatching-egg.gif',
    pauseSrc: '/assets/icons/secrets/lounge/cats/hatching-egg_pause.png',
    iconSrc: '/assets/icons/secrets/lounge/cats/hatching-egg_pause.png',
    width: 280,
    height: 255,
  },
};

const OFF_CAT = '/assets/icons/secrets/lounge/cats/special/off_cat.png';
const OFF_CAT_LEFT = '/assets/icons/secrets/lounge/cats/special/off_cat_left.png';
const OFF_MINI_CAT = '/assets/icons/secrets/lounge/cats/special/off_mini-cat.png';
const OFF_MINI_CAT_LEFT = '/assets/icons/secrets/lounge/cats/special/off_mini-cat_left.png';
const OFF_JOHN = '/assets/icons/secrets/lounge/cats/special/off_john.png';
const OFF_STAR = '/assets/icons/secrets/lounge/cats/special/off_star.png';
const OFF_BEE = '/assets/icons/secrets/lounge/cats/special/off_bee-lady-bug.png';
const OFF_REPT = '/assets/icons/secrets/lounge/cats/special/off_rept-clip.png';

const BEAN_CAT_VARIANTS = [
  { src: '/assets/icons/secrets/lounge/cats/hatching-cat_01.png', width: 245, height: 125 },
  { src: '/assets/icons/secrets/lounge/cats/hatching-cat_02.png', width: 235, height: 150 },
  { src: '/assets/icons/secrets/lounge/cats/hatching-cat_03.png', width: 285, height: 135 },
  { src: '/assets/icons/secrets/lounge/cats/hatching-cat_04.png', width: 230, height: 130 },
] as const;

const EVANGELINE_ROME_BEAN_CAT = {
  id: 'NCZ-000063',
  visual: {
    src: '/assets/icons/secrets/lounge/cats/hatching-cat_05.png',
    width: 275,
    height: 130,
  },
} as const;

const SPECIAL_CAT_NAMES = [
  'akhouri',
  'earl-gray',
  'fire',
  'g-type',
  'ninja',
  'passion',
  'quantum',
  'whale',
] as const;
type SpecialCatName = (typeof SPECIAL_CAT_NAMES)[number] | 'csm' | 'gulnur' | 'namrith';
const SPECIAL_CAT_VARIANT_NAMES = ['earl-gray', 'passion', 'quantum', 'whale'] as const;
const MINI_CAT_NAMES_WITHOUT_LEFT_SPRITE = ['akhouri', 'g-type', 'namrith'] as const;

const MINI_CAT_SIZE = { width: 625, height: 415 } as const;
const SPECIAL_CAT_SIZE = { width: 585, height: 440 } as const;

function specialCatVisual(name: SpecialCatName, size: 'mini' | 'cat'): MemberVisual {
  const dimensions = size === 'mini' ? MINI_CAT_SIZE : SPECIAL_CAT_SIZE;
  const src = `/assets/icons/secrets/lounge/cats/special/${name}_${size}.png`;
  return {
    kind: 'static',
    src,
    leftSrc:
      size === 'mini' && MINI_CAT_NAMES_WITHOUT_LEFT_SPRITE.some((miniName) => miniName === name)
        ? src
        : `/assets/icons/secrets/lounge/cats/special/${name}_${size}_left.png`,
    offSrc: size === 'mini' ? OFF_MINI_CAT : OFF_CAT,
    offLeftSrc: size === 'mini' ? OFF_MINI_CAT_LEFT : OFF_CAT_LEFT,
    iconSrc: src,
    width: dimensions.width,
    height: dimensions.height,
  };
}

export const MINI_CAT_VARIANTS = SPECIAL_CAT_NAMES.map((name) => ({
  src: `/assets/icons/secrets/lounge/cats/special/${name}_mini.png`,
  width: MINI_CAT_SIZE.width,
  height: MINI_CAT_SIZE.height,
}));

export const SPECIAL_CAT_VARIANTS = SPECIAL_CAT_VARIANT_NAMES.map((name) => ({
  src: `/assets/icons/secrets/lounge/cats/special/${name}_cat.png`,
  width: SPECIAL_CAT_SIZE.width,
  height: SPECIAL_CAT_SIZE.height,
}));

/** Explicit lounge sprites for mapped mini and special-cat members. */
export const MEMBER_SPECIAL_CAT: Readonly<Record<string, SpecialCatName>> = {
  'NCZ-000005': 'earl-gray',
  'NCZ-000007': 'passion',
  'NCZ-000008': 'quantum',
  'NCZ-000009': 'fire',
  'NCZ-000010': 'whale',
  'NCZ-000011': 'ninja',
  'NCZ-000017': 'gulnur',
  'NCZ-000021': 'csm',
  'NCZ-000014': 'g-type',
  'NCZ-000015': 'akhouri',
  'NCZ-000066': 'namrith',
};

const JOHN_ICON = '/assets/icons/secrets/lounge/cats/john_pause.png';

const JOHN_VISUAL: MemberVisual = {
  kind: 'animated',
  src: '/assets/icons/secrets/lounge/cats/special/john.gif',
  pauseSrc: JOHN_ICON,
  offSrc: OFF_JOHN,
  iconSrc: JOHN_ICON,
  width: 505,
  height: 560,
};

/** Star is a mapped named member; other unmapped named members stay data-only. */
export const STAR_MEMBER_ID = 'NCZ-000002';

const STAR_ICON = '/assets/icons/secrets/lounge/cats/star_pause.png';

const STAR_VISUAL: MemberVisual = {
  kind: 'animated',
  src: '/assets/icons/secrets/lounge/cats/special/star_gif.gif',
  pauseSrc: '/assets/icons/secrets/lounge/cats/special/star_pause.png',
  offSrc: OFF_STAR,
  iconSrc: STAR_ICON,
  width: 568,
  height: 611,
};

/** Bee Ladybug is a mapped named member. */
export const BEE_MEMBER_ID = 'NCZ-000003';

const BEE_ICON = '/assets/icons/secrets/lounge/cats/bee-lady-bug_pause.png';

const BEE_VISUAL: MemberVisual = {
  kind: 'animated',
  src: '/assets/icons/secrets/lounge/cats/special/bee-lady-bug_gif.gif',
  pauseSrc: BEE_ICON,
  offSrc: OFF_BEE,
  iconSrc: BEE_ICON,
  width: 475,
  height: 565,
};

/** ReptClip is a mapped named member. */
export const REPT_MEMBER_ID = 'NCZ-000004';

const REPT_ICON = '/assets/icons/secrets/lounge/cats/special/rept-clip_pause.png';

const REPT_VISUAL: MemberVisual = {
  kind: 'animated',
  src: '/assets/icons/secrets/lounge/cats/special/rept-clip_gif.gif',
  pauseSrc: REPT_ICON,
  offSrc: OFF_REPT,
  iconSrc: REPT_ICON,
  width: 520,
  height: 540,
};

const NAMED_VISUALS: Readonly<Record<string, MemberVisual>> = {
  [STAR_MEMBER_ID]: STAR_VISUAL,
  [BEE_MEMBER_ID]: BEE_VISUAL,
  [REPT_MEMBER_ID]: REPT_VISUAL,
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

function staticVisual(variant: {
  src: string;
  offSrc?: string;
  width: number;
  height: number;
}): MemberVisual {
  return {
    kind: 'static',
    src: variant.src,
    ...(variant.offSrc ? { offSrc: variant.offSrc } : {}),
    iconSrc: variant.src,
    width: variant.width,
    height: variant.height,
  };
}

function mappedSpecialCatVisual(memberId: string, size: 'mini' | 'cat'): MemberVisual | null {
  const name = MEMBER_SPECIAL_CAT[memberId];
  return name ? specialCatVisual(name, size) : null;
}

/**
 * Mode → character visual mapping.
 * Mini cats use the special mini sprites; special cats use the matching native sprites.
 * Named members stay data-only until a sprite is mapped by id.
 * Returning null means the member is data-only until mapped.
 */
export function resolveMemberVisual(
  member: Pick<DevMember, 'id' | 'mode' | 'egg'>,
): MemberVisual | null {
  switch (member.mode) {
    case MEMBER_MODE.EGG: {
      const variant = member.egg ?? 'egg';
      const visual = EGG_VISUALS[variant] ?? EGG_VISUALS.egg;
      return visual;
    }
    case MEMBER_MODE.BEAN_CAT: {
      if (member.id === EVANGELINE_ROME_BEAN_CAT.id) {
        return staticVisual(EVANGELINE_ROME_BEAN_CAT.visual);
      }

      const variant = BEAN_CAT_VARIANTS[pickVariantIndex(member.id, BEAN_CAT_VARIANTS.length)]!;
      return staticVisual(variant);
    }
    case MEMBER_MODE.MINI_CAT:
      return mappedSpecialCatVisual(member.id, 'mini');
    case MEMBER_MODE.SPECIAL_CAT:
      return mappedSpecialCatVisual(member.id, 'cat');
    case MEMBER_MODE.NAMED:
      return NAMED_VISUALS[member.id] ?? null;
    case MEMBER_MODE.JOHN:
      return JOHN_VISUAL;
    default:
      return null;
  }
}
