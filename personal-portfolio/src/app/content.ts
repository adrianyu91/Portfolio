// Single source of truth for the text and project data on the site. The town signs, the screens
// and the project list are all drawn from here.

export const header = {
  name: 'Adrian Yu',
  title: 'Software engineer',
  city: 'Toronto',
};

export const links = {
  email: 'adriancsyu@gmail.com',
  github: 'https://github.com/adrianyu91',
  linkedin: 'https://www.linkedin.com/in/adrian-yu-740509215/',
  resume: '/Adrian_Yu_Resume.pdf',
};

/** Painted on the wall of the About Me room, one entry per line. */
export const verse = {
  lines: ["FOR WE ARE GOD'S", 'HANDIWORK'],
  reference: 'EPHESIANS 2:10',
};

export type ProjectId = 'tre' | 'hoop' | 'book' | 'card' | 'car' | 'order' | 'inv';

export type Project = {
  /** Picks the building that stands for this project. */
  id: ProjectId;
  name: string;
  description: string;
  tech: string[];
  /** Public repositories only. */
  github?: string;
  website?: string;
  /** An extra line under an open project. */
  comingSoon?: string;
  /** Present when the building is taped off. A closed project shows no links. */
  closed?: { label: 'BETA' | 'PRIVATE' | 'SOON'; note: string };
};

/** In the order the buildings are placed: the first is nearest the top of the town. */
export const projects: Project[] = [
  {
    id: 'tre',
    name: 'Trevona',
    description:
      'My own business and biggest project: an auto-checkout service. I built the customer website and the admin tools that run it.',
    tech: ['Next.js', 'TypeScript', 'Supabase'],
    comingSoon: 'A public home page is on its way.',
  },
  {
    id: 'hoop',
    name: 'HoopLab',
    description: 'A basketball workout library and training planner, built with a teammate.',
    tech: ['TypeScript', 'React', 'Node.js', 'AWS'],
    github: `${links.github}/HoopLab`,
  },
  {
    id: 'book',
    name: 'The Reading Room',
    description:
      'A desktop bookstore where you can browse, search and buy books. It was a university course project.',
    tech: ['Java', 'JavaFX'],
    github: `${links.github}/Bookstore-Application`,
  },
  {
    id: 'card',
    name: 'Card Tracker',
    description:
      'Helps Canadians with several credit cards see how much of each limit is used, what to pay before a statement closes, and what’s due.',
    tech: ['TypeScript', 'Next.js', 'Postgres'],
    closed: { label: 'BETA', note: 'This project is in beta.' },
  },
  {
    id: 'car',
    name: 'CARLA Simulation',
    description:
      'A car that drives itself in the CARLA simulator. It finds the lane from its camera and steers to stay in it.',
    tech: ['Python', 'OpenCV'],
    github: `${links.github}/CARLA-Simulation`,
  },
  {
    id: 'order',
    name: 'Order Tracker',
    description:
      'Reads order emails from Walmart and Costco and shows where each order stands, all in one place.',
    tech: ['Python', 'FastAPI', 'SQLite'],
    closed: { label: 'PRIVATE', note: 'This project is private for now.' },
  },
  {
    id: 'inv',
    name: 'EasyBooks',
    description:
      'A desktop app for a small reselling business. It keeps track of purchases, stock, sales, receipts and HST.',
    tech: ['TypeScript', 'Electron', 'SQLite'],
    closed: { label: 'SOON', note: 'This project is still being built.' },
  },
];

/** The eighth building, which holds the cases below. */
export const about = { id: 'mus' as const, name: 'About Me' };

export type CaseId = 'about' | 'resume' | 'github' | 'linkedin' | 'email';

export type Case = {
  id: CaseId;
  label: string;
  name: string;
  text: string;
  action?: string;
};

export const cases: Case[] = [
  {
    id: 'about',
    label: 'ABOUT',
    name: 'About me',
    text: 'Hi, I’m Adrian, a software engineer in Toronto. I run Trevona, my own business, and I like building tools people use every day. My background is in computer engineering at TMU.',
  },
  {
    id: 'resume',
    label: 'RESUME',
    name: 'Resume',
    text: 'My education, work experience and projects on one page.',
    action: 'Open resume',
  },
  {
    id: 'github',
    label: 'GITHUB',
    name: 'GitHub',
    text: 'The code for my public projects.',
    action: 'Open GitHub',
  },
  {
    id: 'linkedin',
    label: 'LINKEDIN',
    name: 'LinkedIn',
    text: 'Where I’ve worked and studied.',
    action: 'Open LinkedIn',
  },
  {
    id: 'email',
    label: 'EMAIL',
    name: 'Email',
    text: 'Want to talk? Send me an email.',
    action: 'Send email',
  },
];

export const meta = {
  title: 'Adrian Yu, software engineer',
  description: 'Adrian Yu, software engineer in Toronto. Projects, resume and contact.',
  url: 'https://adrian-yu.vercel.app',
};

export const ui = {
  menu: { leave: 'Leave', projects: 'Projects', contact: 'Contact', settings: 'Settings' },
  projects: { title: 'Projects', builtWith: 'Built with', github: 'GitHub', website: 'Website' },
  back: 'Back to town',
  close: 'Close',
  contact: { title: 'Contact', intro: 'Want to talk? Send me an email.' },
  hint: {
    keys: 'Walk with the arrow keys, or click a building',
    touch: 'Tap a building to walk there',
    room: 'Walk up to a case to open it',
  },
  settings: {
    title: 'Settings',
    timeOfDay: 'Time of day',
    sunrise: 'Sunrise',
    noon: 'Noon',
    sunset: 'Sunset',
    night: 'Night',
    live: 'Follow Toronto time',
    season: 'Season',
    seasons: {
      auto: 'Real date',
      spring: 'Spring',
      summer: 'Summer',
      fall: 'Fall',
      winter: 'Winter',
    },
    lamps: 'Lamp posts',
    lampModes: { auto: 'On at night', on: 'Always on', off: 'Always off' },
    weather: 'Snow, petals and leaves',
    hair: 'Hair',
    shirt: 'Shirt',
    bag: 'Backpack',
    skin: 'Skin',
    reset: 'Reset everything',
  },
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
