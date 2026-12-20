/**
 * Official UNLOOP visual design tokens.
 * Warm ivory editorial palette anchored by deep burgundy and muted rose accents.
 */

export const BRAND_COLORS = {
  background: '#F8F4EE',
  primary: '#681332',
  primaryHover: '#4E0E26',
  secondaryAccent: '#B85C7C',
  softAccentBg: '#EED6DF',
  textPrimary: '#251C21',
  textSecondary: '#78656E',
  surfaceCard: '#FFFCF9',
  borderSubtle: '#E5D5DA',
} as const;

export const BRAND_ASSETS = {
  /** Extracted transparent infinity-loop symbol, silhouette, and pixel fragments (no lettering). */
  symbolPath: '/assets/images/unloop-symbol.png',
  symbolAlt:
    'UNLOOP symbol featuring a dissolving burgundy infinity loop with a human silhouette and pixel fragments',
  /** Exact dimensions of the tightly cropped transparent PNG (953 x 492). */
  symbolWidth: 953,
  symbolHeight: 492,
} as const;

export const BRAND_IDENTITY = {
  name: 'UNLOOP',
  fullTitle: 'Digital Influence Investigation & Protection System',
  tagline: 'We investigate. We inform. You decide.',
  team: 'Made by Team NYMOS',
  institution: 'Aditya Degree Women’s College',
  copyright: '© 2026 UNLOOP. All rights reserved.',
} as const;
