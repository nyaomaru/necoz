export type MemberMode = 1 | 2 | 3 | 4 | 5 | 6;

/** Mode-1 egg sprite keys (maps to egg_gif / egg-01_gif / …). */
export const EGG_VARIANTS = ['egg', 'egg-01', 'egg-02', 'egg-03'] as const;
export type EggVariant = (typeof EGG_VARIANTS)[number];

export type DevMember = {
  id: string;
  name: string;
  link: string;
  mode: MemberMode;
  note: string;
  /** Required for mode 1 — which egg gif to render. */
  egg?: EggVariant;
  /** Required for mode 5+ — shown under the display name. */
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
