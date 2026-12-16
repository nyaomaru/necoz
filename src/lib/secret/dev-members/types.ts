export type MemberMode = 1 | 2 | 3 | 4 | 5 | 6;

export type DevMember = {
  id: string;
  name: string;
  link: string;
  mode: MemberMode;
  note: string;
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
