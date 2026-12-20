/**
 * Frontend view-model types for the UNLOOP Evidence Lookup workspace view.
 *
 * Strictly mirrors confirmed FastAPI `InvestigationRecord` and
 * `IntelligenceAnalyzeResponse` shapes (`claim_analysis`,
 * `product_identity_analysis`, regulatory evidence, and extracted evidence).
 * Missing fields remain null/undefined and are never fabricated client-side.
 */

export type ClaimVerificationBucket =
  | 'supported'
  | 'needs_verification'
  | 'likely_misleading'
  | 'unavailable';

export type EvidenceAssessmentState =
  | 'supports_claim'
  | 'contradicts_claim'
  | 'insufficient_information'
  | 'conflicting_evidence'
  | 'no_evidence_found'
  | 'source_unavailable'
  | 'identity_mismatch'
  | 'applicability_uncertain';

export type EvidenceLibraryState =
  | 'available'
  | 'ids_only'
  | 'no_evidence_found'
  | 'source_unavailable';

export interface ActiveInvestigationMeta {
  investigationId: number | null;
  productName: string | null;
  category: string | null;
  sourceType: string | null;
  sourceUrl: string | null;
  createdAt: string | null;
}

export interface EvidenceReferenceItem {
  id: string;
  evidenceId: string | null;
  title: string | null;
  authority: string | null;
  passage: string | null;
  url: string | null;
  pageNumber: string | number | null;
  retrievalDate: string | null;
  verificationStatus: string | null;
  productCategory: string | null;
  isMetadataUnavailable: boolean;
  /** Semantic similarity is kept strictly raw/optional and never converted to truth % */
  similarityNote: string | null;
}

export interface ClaimEvidenceItem {
  id: string;
  claimText: string;
  claimType: string | null;
  claimStatus: string | null;
  bucket: ClaimVerificationBucket;
  assessmentState: EvidenceAssessmentState;
  explanation: string | null;
  reasonCode: string | null;
  reasonLabel: string | null;
  supportingEvidenceRefs: string[];
  contradictions: string[];
  missingInformation: string[];
  recommendedActions: string[];
  verificationStatus: string | null;
}

export interface IdentityComparisonRow {
  field: string;
  submittedValue: string | null;
  referenceValue: string | null;
  status: 'match' | 'discrepancy' | 'missing' | 'unknown';
}

export interface ProductIdentityViewModel {
  available: boolean;
  status: string | null;
  summaryNote: string | null;
  comparisonRows: IdentityComparisonRow[];
  matchingFields: string[];
  discrepancies: string[];
  missingInformation: string[];
  barcodeStatus: string | null;
  fssaiStatus: string | null;
  fssaiApplicable: boolean;
  regulatoryEvidence: EvidenceReferenceItem[];
  recommendedFallbackSearches: string[];
}

export interface EvidenceLookupViewModel {
  hasActiveInvestigation: boolean;
  hasAnalysisResult: boolean;
  isSample: boolean;
  meta: ActiveInvestigationMeta;
  summaryCounts: {
    supported: number;
    needsVerification: number;
    likelyMisleading: number;
    totalAnalyzed: number;
  };
  claims: ClaimEvidenceItem[];
  evidenceLibraryState: EvidenceLibraryState;
  evidenceItems: EvidenceReferenceItem[];
  idOnlyReferences: string[];
  extractedEvidenceItems: EvidenceReferenceItem[];
  productIdentity: ProductIdentityViewModel;
  claimSearchHint: string | null;
}

export type EvidenceFilterState = {
  searchQuery: string;
  claimStatus: 'all' | ClaimVerificationBucket;
  authority: string;
  category: string;
  availability: 'all' | 'full_metadata' | 'ids_only' | 'missing_source';
};
