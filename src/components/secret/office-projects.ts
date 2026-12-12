export const officeProjects = [
  {
    slug: 'type-tune',
    name: 'Type Tune',
    width: 2480,
    height: 810,
    hoverLift: 20,
    desktop: { left: 'calc(2% + 2rem)', bottom: 6 },
    phone: { left: '4.4%', bottom: 1 },
    iconWidth: 767,
    iconHeight: 333,
    description:
      'Plan and move shared TypeScript types with a CLI that updates imports and validates the changes.',
    href: 'https://type-tune-nine.vercel.app/',
  },
  {
    slug: 'changelog-bot',
    name: 'Changelog Bot',
    width: 535,
    height: 540,
    hoverLift: 15,
    desktop: { left: '26%', bottom: 22 },
    phone: { left: '22%', bottom: 21 },
    iconWidth: 507,
    iconHeight: 340,
    description:
      'Generate changelogs from Git history and release notes, with the option to open a pull request.',
    href: 'https://github.com/necoz-oss/changelog-bot',
  },
  {
    slug: 'is-kit',
    name: 'is-kit',
    width: 560,
    height: 805,
    desktop: { left: '34.8%', bottom: 10 },
    phone: { left: '43.4%', bottom: 12 },
    iconWidth: 414,
    iconHeight: 356,
    description:
      'Compose small runtime checks into reusable TypeScript type guards with this dependency-free toolkit.',
    href: 'https://is-kit.dev/',
  },
];
