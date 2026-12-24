export type OfficeProject = {
  slug: string;
  name: string;
  width: number;
  height: number;
  hoverLift?: number;
  desktop: { left: string; bottom: number | string };
  phone: { left: string; bottom: number | string };
  /** When false, render a static PNG with no pause swap. Default true. */
  animated?: boolean;
  /** When false, place the asset only — no preview, dialog, or link. Default true. */
  interactive?: boolean;
  description?: string;
  href?: string;
  iconWidth?: number;
  iconHeight?: number;
  /** Footer / dialog icon path. Defaults to /assets/icons/secrets/office/secret-office-${slug}-icon.png. */
  iconSrc?: string;
  /** Scene image override for projects that use a distinct icon asset. */
  sceneSrc?: string;
  /** Character or decoration layered over the scene image. */
  sceneOverlay?: {
    src: string;
    hoverSrc: string;
    width: number;
    height: number;
    left: string;
    bottom: string;
  };
  zIndex?: number;
  /** Desktop size multiplier. Defaults to 1. */
  desktopScale?: number;
  /** Phone-only size multiplier. Defaults to 1. */
  phoneScale?: number;
  /** Phone-only stacking override. Desktop keeps `zIndex`. */
  phoneZIndex?: number;
};

export const officeProjects: OfficeProject[] = [
  {
    slug: 'view-view',
    name: 'View View',
    width: 690,
    height: 700,
    desktop: { left: '63.04%', bottom: 67.45 },
    phone: { left: '27.7%', bottom: 67.8 },
    zIndex: 1,
    description:
      'Watch data structures and algorithms move step by step so the data flow is easier to see.',
    href: 'https://github.com/nyaomaru/dsa-view-view',
    iconWidth: 690,
    iconHeight: 700,
  },
  {
    slug: 'rocket-launch-pad',
    name: 'Rocket Launch Pad',
    width: 1315,
    height: 335,
    animated: false,
    sceneSrc: '/assets/icons/secrets/office/secret-office-rocket-launch-pad-icon.png',
    sceneOverlay: {
      src: '/assets/icons/secrets/office/nyaomaru-xmas.gif',
      hoverSrc: '/assets/icons/secrets/office/nyaomaru_xmas_01.png',
      width: 830,
      height: 805,
      left: '50%',
      bottom: '58%',
    },
    desktop: { left: '45.23%', bottom: 21.01 },
    phone: { left: '36%', bottom: 26 },
    zIndex: 2,
    description: 'Merry Christmas!!! 🎅🎄🎉 Go to lounge! 👉',
    iconSrc: '/assets/icons/secrets/office/nyaomaru_xmas_01.png',
    iconWidth: 830,
    iconHeight: 805,
  },
  {
    slug: 'cat-tower',
    name: 'Cat Tower',
    width: 830,
    height: 855,
    animated: false,
    interactive: false,
    desktop: { left: '76.49%', bottom: 'calc(28.12% + 1.5rem)' },
    phone: { left: '60.8%', bottom: 27.7 },
    zIndex: 1,
  },
  {
    slug: 'type-tune',
    name: 'Type Tune',
    width: 2480,
    height: 810,
    hoverLift: 20,
    desktop: { left: 'calc(2% + 2rem)', bottom: 6 },
    phone: { left: '-3%', bottom: 0 },
    zIndex: 5,
    iconWidth: 767,
    iconHeight: 333,
    description:
      'Move shared TypeScript types with a reviewable plan, type import updates, and tsc validation.',
    href: 'https://github.com/necoz-oss/type-tune',
  },
  {
    slug: 'changelog-bot',
    name: 'Changelog Bot',
    width: 535,
    height: 540,
    hoverLift: 15,
    desktop: { left: '26%', bottom: 22 },
    phone: { left: '26%', bottom: 26 },
    zIndex: 5,
    iconWidth: 507,
    iconHeight: 340,
    description:
      'Generate changelogs from commits, PR titles, and release notes, with an option to open a PR.',
    href: 'https://github.com/necoz-oss/changelog-bot',
  },
  {
    slug: 'is-kit',
    name: 'is-kit',
    width: 560,
    height: 805,
    desktop: { left: '34.8%', bottom: 10 },
    phone: { left: '43.9%', bottom: 10.3 },
    desktopScale: 1.2,
    phoneScale: 1.2,
    zIndex: 3,
    phoneZIndex: 5,
    iconWidth: 414,
    iconHeight: 356,
    description:
      'Combine small runtime checks into reusable TypeScript type guards that preserve type narrowing.',
    href: 'https://github.com/necoz-oss/is-kit',
  },
  {
    slug: 'craft',
    name: 'Craft',
    width: 2140,
    height: 630,
    animated: false,
    interactive: false,
    desktop: { left: '41.5%', bottom: 6.4 },
    phone: { left: '28.2%', bottom: 8.8 },
    zIndex: 4,
  },
  {
    slug: 'nyaomaru',
    name: 'Run Away From Work',
    width: 850,
    height: 885,
    animated: false,
    sceneSrc: '/assets/icons/secrets/office/desk-and-chair.png',
    desktop: { left: '69%', bottom: 7.02 },
    phone: { left: '68%', bottom: 6 },
    zIndex: 5,
    description:
      'Take a quick break at the desk and jump through the tiny Run Away From Work browser game.',
    href: 'https://nyaomaru-portfolio.vercel.app/game',
    iconSrc: '/assets/icons/secrets/office/secret-office-nyaomaru-game.png',
    iconWidth: 2636,
    iconHeight: 1776,
  },
];

export const interactiveOfficeProjects = officeProjects.filter(
  (project) => project.interactive !== false && project.description,
);
