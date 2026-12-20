/**
 * Frontend view-model types for the UNLOOP Psychological Behaviour workspace page.
 *
 * Strictly maps confirmed FastAPI `persuasion_analysis` and `voice_response`
 * objects without fabricating ML metrics, scores, triggers, or price history.
 */

export type PersuasionKey =
  | 'urgency'
  | 'scarcity'
  | 'fomo'
  | 'social_proof'
  | 'emotional_appeal'
  | 'fake_discount';

export type PersuasionTechniqueStatus =
  | 'detected'
  | 'not_detected'
  | 'needs_review'
  | 'needs_verification'
  | 'unavailable';

export interface HighlightTriggerSpan {
  id: string;
  techniqueKey: PersuasionKey;
  techniqueLabel: string;
  text: string;
  start?: number;
  end?: number;
}

export interface PriceObservationItem {
  date: string;
  price: string;
  source?: string;
}

export interface PriceAnchorEvidenceModel {
  advertisedOriginalPrice: string | null;
  offerPrice: string | null;
  comparableHistoricalPrices: PriceObservationItem[];
  strikethroughEvidence: string | null;
  countdownObservation: string | null;
  visualAnchorDiscrepancy: string | null;
  verificationStatus: 'pending_adapter' | 'verified' | 'insufficient_history' | 'unavailable';
}

export interface PersuasionTechniqueDetail {
  key: PersuasionKey;
  label: string;
  shortDescription: string;
  documentedMethod: string;
  backendMethod: string | null;
  status: PersuasionTechniqueStatus;
  explanation: string | null;
  psychologicalContext: string;
  scoreContribution: number | null;
  triggers: HighlightTriggerSpan[];
  relevantEvidence: string[];
  missingInformation: string[];
  pendingNote: string | null;
}

export interface EvaluationReportMeta {
  label: string;
  details: string;
}

export interface PsychologicalBehaviourViewModel {
  hasActiveInvestigation: boolean;
  hasAnalysisResult: boolean;
  isSample: boolean;
  meta: {
    investigationId: number | null;
    productName: string | null;
    sourceType: string | null;
  };
  advertisementText: string | null;
  influenceScore: number | null;
  influenceLevel: string | null;
  interventionRequired: boolean;
  evaluationStatus: string | null;
  evaluationReport: EvaluationReportMeta | null;
  voiceMessage: string | null;
  techniques: PersuasionTechniqueDetail[];
  allTriggers: HighlightTriggerSpan[];
  priceAnchor: PriceAnchorEvidenceModel;
}
