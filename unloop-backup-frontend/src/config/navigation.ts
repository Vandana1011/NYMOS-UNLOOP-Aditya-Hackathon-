import type {NavigationLink, PlaceholderRouteMeta} from '@/src/types';
import type {WorkspaceNavItem} from '@/src/types/investigation';

/**
 * Frontend route definitions prepared for UNLOOP backend integration.
 */
export const APP_ROUTES = {
  home: '/',
  login: '/login',
  signup: '/signup',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  verifyEmail: '/verify-email',
  terms: '/terms',
  privacy: '/privacy',
  welcome: '/welcome',
  investigation: '/app/investigation',
  evidenceLookup: '/app/evidence-lookup',
  psychologicalBehaviour: '/app/psychological-behaviour',
  emotionalAppeal: '/app/emotional-appeal',
  influenceNetwork: '/app/influence-network',
  decisionCentre: '/app/decision-centre',
  influenceDiary: '/app/influence-diary',
  myActivity: '/app/my-activity',
  savedReports: '/app/saved-reports',
  dashboard: '/app/dashboard',
  settings: '/app/settings',
  helpTutorial: '/app/help',
  myProfile: '/app/profile',
} as const;

/**
 * Primary protected workspace sidebar navigation in exact required order.
 */
export const WORKSPACE_NAV_ITEMS: readonly WorkspaceNavItem[] = [
  {
    key: 'investigation',
    path: APP_ROUTES.investigation,
    icon: 'scan-search',
    labelKey: 'investigation',
  },
  {
    key: 'evidenceLookup',
    path: APP_ROUTES.evidenceLookup,
    icon: 'file-search',
    labelKey: 'evidenceLookup',
  },
  {
    key: 'psychologicalBehaviour',
    path: APP_ROUTES.psychologicalBehaviour,
    icon: 'brain',
    labelKey: 'psychologicalBehaviour',
  },
  {
    key: 'emotionalAppeal',
    path: APP_ROUTES.emotionalAppeal,
    icon: 'heart-pulse',
    labelKey: 'emotionalAppeal',
  },
  {
    key: 'influenceNetwork',
    path: APP_ROUTES.influenceNetwork,
    icon: 'network',
    labelKey: 'influenceNetwork',
  },
  {
    key: 'decisionCentre',
    path: APP_ROUTES.decisionCentre,
    icon: 'scale',
    labelKey: 'decisionCentre',
  },
  {
    key: 'influenceDiary',
    path: APP_ROUTES.influenceDiary,
    icon: 'book-open',
    labelKey: 'influenceDiary',
  },
  {
    key: 'myActivity',
    path: APP_ROUTES.myActivity,
    icon: 'activity',
    labelKey: 'myActivity',
  },
  {
    key: 'savedReports',
    path: APP_ROUTES.savedReports,
    icon: 'file-text',
    labelKey: 'savedReports',
  },
  {
    key: 'dashboard',
    path: APP_ROUTES.dashboard,
    icon: 'layout-dashboard',
    labelKey: 'dashboard',
  },
] as const;

/**
 * Bottom protected workspace sidebar utility links (followed by Logout button).
 */
export const WORKSPACE_BOTTOM_NAV_ITEMS: readonly WorkspaceNavItem[] = [
  {
    key: 'settings',
    path: APP_ROUTES.settings,
    icon: 'settings',
    labelKey: 'settings',
  },
  {
    key: 'helpTutorial',
    path: APP_ROUTES.helpTutorial,
    icon: 'circle-help',
    labelKey: 'helpTutorial',
  },
  {
    key: 'myProfile',
    path: APP_ROUTES.myProfile,
    icon: 'user-circle',
    labelKey: 'myProfile',
  },
] as const;

export const NAVBAR_ANCHORS = {
  discover: '#discover',
  howItWorks: '#how-it-works',
  disclaimer: '#disclaimer',
} as const;

export const FOOTER_LINKS: readonly NavigationLink[] = [
  {label: 'How It Works', href: NAVBAR_ANCHORS.howItWorks, type: 'anchor'},
  {label: 'Disclaimer', href: NAVBAR_ANCHORS.disclaimer, type: 'anchor'},
] as const;

/**
 * Metadata for public/policy placeholder routes.
 */
export const PLACEHOLDER_ROUTES: Record<string, PlaceholderRouteMeta> = {
  terms: {
    path: APP_ROUTES.terms,
    title: 'Terms of Use — UNLOOP',
    heading: 'Terms of Use',
    description:
      'The final Terms of Use document is being prepared for the production release of UNLOOP. This temporary placeholder does not constitute a legally binding agreement.',
    futureCapability: 'Upcoming phase: Approved Terms of Use published prior to live onboarding.',
  },
  privacy: {
    path: APP_ROUTES.privacy,
    title: 'Privacy Policy — UNLOOP',
    heading: 'Privacy Policy',
    description:
      'The final Privacy Policy detailing backend data handling, retention, and anonymization practices is being prepared for the production release of UNLOOP.',
    futureCapability: 'Upcoming phase: Full Privacy Policy published prior to live user accounts.',
  },
  welcome: {
    path: APP_ROUTES.welcome,
    title: 'Welcome — UNLOOP',
    heading: 'Welcome to UNLOOP',
    description:
      'This protected route is displayed only after successful authentication via the FastAPI backend.',
    futureCapability: 'Upcoming phase: Post-login orientation and guided workspace introduction.',
  },
  investigation: {
    path: APP_ROUTES.investigation,
    title: 'Investigation — UNLOOP',
    heading: 'Start an Investigation',
    description:
      'Protected UNLOOP investigation workspace connected to the FastAPI backend.',
    futureCapability: 'Live analysis executes once the backend ProductContext schema is confirmed.',
  },
};

/**
 * Resolves the active WorkspaceNavItem for breadcrumb labels.
 */
export function findWorkspaceNavItem(pathname: string): WorkspaceNavItem | undefined {
  return [...WORKSPACE_NAV_ITEMS, ...WORKSPACE_BOTTOM_NAV_ITEMS].find(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
  );
}

/**
 * Smoothly scrolls to an in-page section element while honoring reduced-motion preferences.
 */
export function scrollToSection(sectionId: string, prefersReducedMotion: boolean): void {
  const normalizedId = sectionId.startsWith('#') ? sectionId.slice(1) : sectionId;
  const target = document.getElementById(normalizedId);

  if (!target) {
    return;
  }

  target.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}
