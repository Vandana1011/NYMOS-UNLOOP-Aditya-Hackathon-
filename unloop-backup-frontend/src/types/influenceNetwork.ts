/**
 * Frontend types for UNLOOP Influence Network & Privacy-Preserving Claim Herd Radar.
 *
 * Strictly models confirmed backend `claim_herd_analysis` response structures
 * and `claim_herd_records` batch submission payloads without fabricating
 * advertiser identities, cross-group links, or reversed HMAC signatures.
 */

export const MAX_CLAIM_HERD_BATCH_RECORDS = 500;

export type SensitiveInfoCategory =
  | 'email'
  | 'phone'
  | 'aadhaar_like'
  | 'url'
  | 'social_handle'
  | 'other';

export interface ClaimHerdBatchRecord {
  ad_id: string;
  claim: string;
  category: string;
  topic: string;
}

export interface ClaimGroupViewModel {
  id: string;
  claimSignature: string;
  shortSignature: string;
  regulatoryKey: string | null;
  mappedAuthority: string | null;
  mappedTopic: string | null;
  occurrenceCount: number;
  repeatedClaim: boolean;
}

export interface ExcludedRecordSummary {
  id: string;
  detectedCategories: SensitiveInfoCategory[];
  reasonLabel: string;
}

export interface RadarNodeLayout {
  groupId: string;
  x: number;
  y: number;
  radius: number;
  satellitePositions: Array<{x: number; y: number}>;
  overflowCount: number;
}

export type TrackingEvidenceKind =
  | 'referral_id'
  | 'utm_campaign'
  | 'promo_code'
  | 'tracking_id'
  | 'merchant_url';

export interface TrackingEvidenceNode {
  id: string;
  kind: TrackingEvidenceKind;
  label: string;
  value: string;
  sourceRef?: string;
}

export interface TrackingEvidenceEdge {
  id: string;
  sourceId: string;
  targetId: string;
  relationship: string;
}

export interface TrackingEvidenceState {
  status: 'connected' | 'unavailable';
  nodes: TrackingEvidenceNode[];
  edges: TrackingEvidenceEdge[];
  summaryNote?: string;
}

export interface InfluenceNetworkSummaryMetrics {
  recordsReceived: number | null;
  recordsEligible: number | null;
  recordsExcluded: number | null;
  totalClaimGroups: number;
  repeatedClaimGroups: number;
}

export interface InfluenceNetworkViewModel {
  hasActiveInvestigation: boolean;
  hasAnalysisResult: boolean;
  hasClaimHerdData: boolean;
  isSample: boolean;
  investigationId: number | null;
  productName: string | null;
  scope: string;
  summary: InfluenceNetworkSummaryMetrics;
  claimGroups: ClaimGroupViewModel[];
  excludedRecords: ExcludedRecordSummary[];
  excludedCategoryCounts: Record<SensitiveInfoCategory, number>;
  trackingEvidence: TrackingEvidenceState;
}
