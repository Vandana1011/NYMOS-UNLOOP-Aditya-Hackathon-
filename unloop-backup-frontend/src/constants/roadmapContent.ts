import type {RoadmapStage} from '@/src/types';

/**
 * Canonical content for the four-pillar UNLOOP investigation roadmap.
 * Coordinates map directly into the dedicated 140×840 desktop central corridor SVG.
 */
export const ROADMAP_STAGES: readonly RoadmapStage[] = [
  {
    stepNumber: '01',
    id: 'understand',
    title: 'Understand',
    description:
      'Recognise persuasive techniques inside advertisements, including urgency, scarcity, FOMO, social proof, emotional appeal and potentially misleading discounts.',
    icon: 'file-search',
    alignment: 'left',
    desktopPosition: {x: 38, y: 100},
    mobilePosition: {y: 80},
  },
  {
    stepNumber: '02',
    id: 'investigate',
    title: 'Investigate',
    description:
      'Examine product claims, screenshots, pricing details and packaging. Explore available evidence and highlight information that still requires verification.',
    icon: 'scan-search',
    alignment: 'right',
    desktopPosition: {x: 102, y: 300},
    mobilePosition: {y: 280},
  },
  {
    stepNumber: '03',
    id: 'connect',
    title: 'Connect',
    description:
      'Explore relationships between advertising signals, repeated claims, tracking parameters and relevant evidence without exposing private user information.',
    icon: 'network',
    alignment: 'left',
    desktopPosition: {x: 38, y: 500},
    mobilePosition: {y: 480},
  },
  {
    stepNumber: '04',
    id: 'decide',
    title: 'Decide',
    description:
      'Review the influence score, weigh purchasing trade-offs and receive multilingual guidance before making your own informed decision.',
    icon: 'scale',
    alignment: 'right',
    desktopPosition: {x: 102, y: 700},
    mobilePosition: {y: 680},
  },
] as const;

export const DISCLAIMER_COPY =
  'UNLOOP is an educational and evidence-assisted investigation platform. Its findings identify advertising techniques and evaluate available information. They do not constitute a guarantee of product authenticity, safety, quality or fraud. Missing evidence does not establish that a claim is false. The final purchasing decision remains with the user.';

export const DISCOVER_COPY = {
  heading: 'Every ad has a story.',
  subheading: 'Discover what’s behind it.',
  description:
    'Advertisements can use urgency, scarcity, social proof and emotional messaging to influence decisions. UNLOOP helps you examine these techniques, investigate product claims and understand the available evidence before making a choice.',
} as const;

export const HERO_COPY = {
  headlineLineOne: 'Understand the persuasion',
  headlineLineTwo: 'behind every promotion.',
  supportingDescription: 'Think before you click. Understand what influences your decisions.',
  loginLabel: 'Log in',
  signupLabel: 'Sign up',
  discoverLabel: 'Discover More',
} as const;

export const FINAL_CTA_COPY = {
  heading: 'See beyond the advertisement.',
  supportingText: 'Understand the influence. Examine the evidence. Make your own decision.',
  buttonLabel: 'Get Started',
} as const;
