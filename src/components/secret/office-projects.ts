export type OfficeProject = {
  slug: string;
  name: string;
  width: number;
  height: number;
  hoverLift?: number;
  desktop: { left: string; bottom: number };
  phone: { left: string; bottom: number };
  /** When false, render a static PNG with no pause swap. Default true. */
  animated?: boolean;
  /** When false, place the asset only — no preview, dialog, or link. Default true. */
  interactive?: boolean;
  description?: string;
  href?: string;
  iconWidth?: number;
  iconHeight?: number;
  /** Footer / dialog icon path. Defaults to secret-office-${slug}-icon.png. */
  iconSrc?: string;
  /** Desktop footer preview layout. Default dialogue. */
  preview?: 'dialogue' | 'game';
  zIndex?: number;
};

export const officeProjects: OfficeProject[] = [
  {
    slug: 'view-view',
    name: 'View View',
    width: 690,
    height: 700,
    desktop: { left: '63.04%', bottom: 67.45 },
    phone: { left: '28%', bottom: 68 },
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
    desktop: { left: '45.23%', bottom: 21.01 },
    phone: { left: '36%', bottom: 26 },
    zIndex: 2,
    description: 'Developing a rocket to go into space.',
    iconWidth: 1315,
    iconHeight: 335,
  },
  {
    slug: 'cat-tower',
    name: 'Cat Tower',
    width: 830,
    height: 855,
    animated: false,
    interactive: false,
    desktop: { left: '79.57%', bottom: 16 },
    phone: { left: '72%', bottom: 18 },
    zIndex: 1,
  },
  {
    slug: 'type-tune',
    name: 'Type Tune',
    width: 2480,
    height: 810,
    hoverLift: 20,
    desktop: { left: 'calc(2% + 2rem)', bottom: 6 },
    phone: { left: '4.4%', bottom: 1 },
    zIndex: 3,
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
    phone: { left: '22%', bottom: 21 },
    zIndex: 3,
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
    phone: { left: '43.4%', bottom: 12 },
    zIndex: 3,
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
    phone: { left: '32%', bottom: 5 },
    zIndex: 4,
  },
  {
    slug: 'nyaomaru',
    name: 'Run Away From Work',
    width: 850,
    height: 1075,
    desktop: { left: '69%', bottom: 7.02 },
    phone: { left: '62%', bottom: 8 },
    zIndex: 5,
    description:
      'Take a quick break at the desk and jump through the tiny Run Away From Work browser game.',
    href: 'https://nyaomaru-portfolio.vercel.app/game',
    iconSrc: '/assets/icons/nyaomaru_game.png',
    iconWidth: 2636,
    iconHeight: 1776,
    preview: 'game',
  },
];

export const interactiveOfficeProjects = officeProjects.filter(
  (project) => project.interactive !== false && project.description,
);
