/**
 * Core TypeScript interfaces and types for the UNLOOP public frontend.
 * Designed for future integration with the Python FastAPI backend and Oracle database.
 */

export type RoadmapStageId = 'understand' | 'investigate' | 'connect' | 'decide';

export type RoadmapIconName = 'file-search' | 'scan-search' | 'network' | 'scale';

export type RoadmapAlignment = 'left' | 'right';

export interface RoadmapStage {
  /** Zero-padded editorial sequence number (e.g., "01"). */
  stepNumber: string;
  /** Unique stage identifier. */
  id: RoadmapStageId;
  /** Short editorial heading for the pillar. */
  title: string;
  /** Supporting explanation of the pillar. */
  description: string;
  /** Semantic icon key mapped inside RoadmapNode. */
  icon: RoadmapIconName;
  /** Desktop side relative to the curved SVG path. */
  alignment: RoadmapAlignment;
  /** Normalized SVG coordinates on the desktop roadmap canvas (viewBox 0 0 920 1120). */
  desktopPosition: {
    x: number;
    y: number;
  };
  /** Normalized SVG coordinates on the mobile roadmap canvas (viewBox 0 0 64 980). */
  mobilePosition: {
    y: number;
  };
}

export interface NavigationLink {
  label: string;
  href: string;
  type: 'anchor' | 'route';
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: unknown;
  signal?: AbortSignal;
  /** Request timeout in milliseconds. Defaults to 12000ms. */
  timeoutMs?: number;
  /** Whether to attach the active Bearer token. Defaults to true when a token exists. */
  includeAuth?: boolean;
  /** Skips global 401 unauthorized session-clear handler (e.g., on POST /auth/login). */
  skipAuthRedirect?: boolean;
}

export interface ApiClientError extends Error {
  code?: import('@/src/types/api.types').ApiErrorCode;
  status: number | null;
  detail?: string;
}

export interface PlaceholderRouteMeta {
  path: string;
  title: string;
  heading: string;
  description: string;
  futureCapability: string;
}
