/**
 * Frontend types for the UNLOOP scan-first Investigation input flow,
 * editable extracted information panel, and unified 8-section report.
 *
 * File uploads, OCR, barcode lookup, and URL extraction remain unconfirmed
 * adapter boundaries — never invent backend endpoints or fabricated results.
 */

import type {InvestigationRecord} from '@/src/types/api.types';

export type InvestigationInputMode = 'url' | 'screenshot' | 'text';

export type InvestigationPhase = 'input' | 'scanning' | 'review' | 'analyzing' | 'report';

export type DataProvenance =
  | 'user_entered'
  | 'ocr_extracted'
  | 'retrieved_evidence'
  | 'unavailable';

export interface ValidatedImageAsset {
  file: File;
  previewUrl: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
}

export interface PackagingEvidenceState {
  front: ValidatedImageAsset | null;
  back: ValidatedImageAsset | null;
}

export interface FieldEntry<T = string> {
  value: T;
  provenance: DataProvenance;
}

export interface ExtractedInvestigationInfo {
  productName: FieldEntry;
  brand: FieldEntry;
  category: FieldEntry;
  variant: FieldEntry;
  quantity: FieldEntry;
  manufacturer: FieldEntry;
  claimText: FieldEntry;
  ingredients: FieldEntry;
  nutrition: FieldEntry;
  barcode: FieldEntry;
  fssaiLicence: FieldEntry;
  originalPrice: FieldEntry;
  offerPrice: FieldEntry;
  buyQuantity: FieldEntry;
  getQuantity: FieldEntry;
  countdownObserved: FieldEntry;
  sourceUrl: FieldEntry;
  sourceType: InvestigationInputMode;
}

export interface PromotionMetrics {
  discountPercent: number | null;
  effectiveCostPerItem: number | null;
}

export type PersuasionTechniqueName =
  | 'Urgency'
  | 'Scarcity'
  | 'FOMO'
  | 'Social Proof'
  | 'Emotional Appeal'
  | 'Fake Discount';

export type TechniqueStatus = 'detected' | 'pending_verification' | 'not_detected' | 'unavailable';

export interface PersuasionTriggerSpan {
  text: string;
  start?: number;
  end?: number;
}

export interface PersuasionTechniqueResult {
  name: PersuasionTechniqueName;
  status: TechniqueStatus;
  explanation?: string;
  triggers: PersuasionTriggerSpan[];
  note?: string;
}

export type ClaimClassification =
  | 'Supported by evidence'
  | 'Needs verification'
  | 'Likely misleading'
  | 'Unavailable';

export interface ClaimItemReport {
  claimText: string;
  classification: ClaimClassification;
  explanation?: string;
  missingInformation: string[];
  contradictions: string[];
  recommendedActions: string[];
}

export interface EvidenceSourceItem {
  title: string;
  authority?: string;
  url?: string;
  pageNumber?: string | number;
  verificationStatus?: string;
  excerpt?: string;
}

export interface ProductIdentityComparison {
  matchingFields: string[];
  discrepancies: string[];
  status?: string;
  note?: string;
}

export interface ClaimHerdSummary {
  status: 'available' | 'unavailable';
  repeatedClaimsCount: number | null;
  batchSize: number | null;
  summaryText?: string;
  items: Array<{label: string; count?: number}>;
}

export interface UnifiedInvestigationReportModel {
  investigationId: number | null;
  createdAt: string | null;
  sourceType: InvestigationInputMode;
  isSample: boolean;
  extracted: ExtractedInvestigationInfo;
  identityComparison: ProductIdentityComparison | null;
  influenceScore: number | null;
  influenceLevel: string | null;
  interventionRequired: boolean;
  persuasionTechniques: PersuasionTechniqueResult[];
  claims: ClaimItemReport[];
  evidenceState: 'available' | 'no_evidence_found' | 'source_unavailable';
  evidenceItems: EvidenceSourceItem[];
  historicalPriceStatus: 'available' | 'unavailable';
  historicalPriceSummary: string | null;
  countdownStatus: 'available' | 'unavailable';
  visualAnchorStatus: 'available' | 'unavailable';
  claimHerd: ClaimHerdSummary;
  voiceMessage: string | null;
  rawRecord: InvestigationRecord | null;
}

export type ImageValidationErrorCode = 'invalidFileType' | 'fileTooLarge';

export type WorkspaceNavKey =
  | 'investigation'
  | 'evidenceLookup'
  | 'psychologicalBehaviour'
  | 'emotionalAppeal'
  | 'influenceNetwork'
  | 'decisionCentre'
  | 'influenceDiary'
  | 'myActivity'
  | 'savedReports'
  | 'dashboard'
  | 'settings'
  | 'helpTutorial'
  | 'myProfile';

export type WorkspaceIconName =
  | 'scan-search'
  | 'file-search'
  | 'brain'
  | 'heart-pulse'
  | 'network'
  | 'scale'
  | 'book-open'
  | 'activity'
  | 'file-text'
  | 'layout-dashboard'
  | 'settings'
  | 'circle-help'
  | 'user-circle';

export interface WorkspaceNavItem {
  key: WorkspaceNavKey;
  path: string;
  icon: WorkspaceIconName;
  labelKey: WorkspaceNavKey;
}
