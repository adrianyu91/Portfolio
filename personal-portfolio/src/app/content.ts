// Single source of truth for the text and project data on the site.

export const header = {
  name: 'Adrian Yu',
  title: 'Computer engineer',
  location: 'Toronto, Ontario',
  revision: 'Rev. December 2026',
};

export const description = [
  'I build software that runs every day and has to be right: order tracking, bookkeeping, credit card due dates.',
  'My background is computer engineering at Toronto Metropolitan University. Every project below lists what broke and how I fixed it.',
];

export const links = {
  email: 'adriancsyu@gmail.com',
  github: 'https://github.com/adrianyu91',
  linkedin: 'https://www.linkedin.com/in/adrian-yu-740509215/',
  resume: '/Adrian_Yu_Resume.pdf',
};

export const verse = {
  text: 'For we are God’s handiwork, created in Christ Jesus to do good works.',
  reference: 'Ephesians 2:10',
};

export const pins = {
  left: ['Python', 'TypeScript', 'Java', 'SQLite', 'Postgres', 'OpenCV'],
  right: ['React', 'Next.js', 'Node.js', 'FastAPI', 'AWS', 'Electron'],
} as const;

export type Tech = (typeof pins.left)[number] | (typeof pins.right)[number];

export type Project = {
  name: string;
  when: string;
  tech: Tech[];
  summary: string;
  issue: string;
  fix: string;
  /** Public repositories only. */
  link?: string;
};

export const projects: Project[] = [
  {
    name: 'Order Tracker',
    when: '2026',
    tech: ['Python', 'SQLite', 'FastAPI'],
    summary:
      'Reads order emails from five inboxes every five minutes and shows where each order stands. It only reads. It never places or changes an order.',
    issue: 'Emails arrive late and out of order, so statuses could go backwards.',
    fix: 'Work out each status from the order’s full email history, not the latest message.',
  },
  {
    name: 'Card Tracker',
    when: '2026, beta',
    tech: ['TypeScript', 'Next.js', 'React', 'Postgres'],
    summary:
      'For Canadians with several credit cards: how much of each limit is used, what to pay before the statement closes, and what is due.',
    issue: 'Sign-up emails sent new users to a localhost link.',
    fix: 'The app now refuses that setting in production.',
  },
  {
    name: 'Inventory & Books',
    when: '2026, in progress',
    tech: ['TypeScript', 'Python', 'Electron', 'React', 'Node.js', 'SQLite'],
    summary:
      'Desktop inventory and bookkeeping for a small reselling business: purchases, stock, sales, receipts and HST.',
    issue: 'Rounding loses pennies, and the books stop adding up.',
    fix: 'Store every amount in whole cents.',
  },
  {
    name: 'CARLA Simulation',
    when: '2025 to 2026',
    tech: ['Python', 'OpenCV'],
    summary:
      'Drives a car in the CARLA simulator, finds the lane from its camera and steers to stay in it.',
    issue: 'One bad camera frame could make the lane centre jump.',
    fix: 'Ignore any jump over 50 pixels and keep the last good position.',
    link: 'https://github.com/adrianyu91/CARLA-Simulation',
  },
  {
    name: 'HoopLab',
    when: 'Team project, 2025',
    tech: ['TypeScript', 'React', 'Node.js', 'AWS'],
    summary: 'A basketball workout library and training planner, built with a teammate.',
    issue:
      'The category filter crashed: categories had become a list, but the filter still treated them as a set.',
    fix: 'Check the list the right way, so filtering by category works.',
    link: 'https://github.com/adrianyu91/HoopLab',
  },
  {
    name: 'The Reading Room',
    when: '2023, course project',
    tech: ['Java'],
    summary: 'A JavaFX bookstore: browse, search and buy books.',
    issue:
      'The shop screen showed every customer the same points balance, 10205, left over from the design.',
    fix: 'Show the signed-in customer’s own points.',
    link: 'https://github.com/adrianyu91/Bookstore-Application',
  },
];

export const meta = {
  title: 'Adrian Yu, computer engineer',
  description:
    'Adrian Yu, computer engineer in Toronto, Ontario. Projects, what broke in each and how it was fixed.',
  url: 'https://adrian-yu.vercel.app',
};

export const ui = {
  sections: {
    description: 'Description',
    pins: 'Pin configuration',
    projects: 'Projects and errata',
    contact: 'Contact',
  },
  links: { email: 'Email', github: 'GitHub', linkedin: 'LinkedIn', resume: 'Resume' },
  chip: {
    group: 'Skills. Select one to see the projects that use it.',
    initials: 'AY',
    prompt: 'select a pin',
  },
  project: { issue: 'Known issue', fix: 'Fix', source: 'Source on GitHub' },
  theme: { toDark: 'Dark theme', toLight: 'Light theme' },
  form: {
    name: 'Name',
    email: 'Email',
    subject: 'Subject',
    message: 'Message',
    send: 'Send message',
    sending: 'Sending...',
    success: 'Message sent.',
    error: `Message not sent. Try again, or email ${links.email}.`,
  },
};
