/** DEV member lounge roles. `dev-members.json` stores these numeric ids. */
export const MEMBER_MODE = {
  EGG: 1,
  BEAN_CAT: 2,
  MINI_CAT: 3,
  SPECIAL_CAT: 4,
  NAMED: 5,
  JOHN: 6,
} as const;

export type MemberMode = (typeof MEMBER_MODE)[keyof typeof MEMBER_MODE];

/** Named and John members show a nickname under the display name. */
export const NICKNAME_MEMBER_MODES: ReadonlySet<MemberMode> = new Set([
  MEMBER_MODE.NAMED,
  MEMBER_MODE.JOHN,
]);

/** Egg sprite keys (maps to egg_gif / egg-01_gif / …). */
export const EGG_VARIANTS = ['egg', 'egg-01', 'egg-02', 'egg-03'] as const;
export type EggVariant = (typeof EGG_VARIANTS)[number];

export type DevMember = {
  id: string;
  name: string;
  link: string;
  mode: MemberMode;
  note: string;
  /** Required for egg members — which egg gif to render. */
  egg?: EggVariant;
  /** Required for named and John members — shown under the display name. */
  nickname?: string;
};

export type MemberVisualKind = 'animated' | 'static';

/** Visual payload for a mapped mode. Null means the mode has no assets yet. */
export type MemberVisual = {
  kind: MemberVisualKind;
  /** Scene sprite (gif or png). */
  src: string;
  /** Hover / pause frame for animated visuals. */
  pauseSrc?: string;
  /** Left-facing lounge sprite. Mini and special cats use this while walking left. */
  leftSrc?: string;
  /** Lights-off lounge sprite. Eggs stay hidden instead. */
  offSrc?: string;
  /** Lights-off left-facing sprite. */
  offLeftSrc?: string;
  /** Message Box / dialog icon. */
  iconSrc: string;
  width: number;
  height: number;
};

export type LoungeMemberPlacement = {
  left: string;
  bottom: number;
  /** Perspective scale (1 = front). */
  scale?: number;
  /** Depth sort; lower bottom → higher z when set. */
  zIndex?: number;
};
