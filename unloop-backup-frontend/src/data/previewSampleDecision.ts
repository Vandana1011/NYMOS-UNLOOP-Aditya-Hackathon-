import type {SupportedLanguage} from '@/src/types/api.types';
import type {
  DecisionAwarenessModel,
  DecisionHistoryItem,
  DecisionSummaryModel,
  RepeatedExposureEvidence,
} from '@/src/types/decision';
import type {BackendVoiceResponse} from '@/src/types/voice';

/**
 * Development-only fictional preview sample for `/preview/decision-centre`.
 * Strictly excluded from production usage and never simulates backend persistence.
 */

export const PREVIEW_SAMPLE_DECISION_SUMMARY: DecisionSummaryModel = {
  hasActiveInvestigation: true,
  investigationId: 1042,
  productName: 'Aurora Radiant Vitamin C Serum (Fictional Sample)',
  productImageUrl: null,
  productUrl: 'https://example.com/fictional-serum',
  advertisedPrice: '₹2,499',
  originalPrice: '₹4,999',
  offerDetails: '50% off festive flash deal (fictional sample offer)',
  claimVerificationStatus: 'needs_verification',
  isSample: true,
};

export const PREVIEW_SAMPLE_DECISION_AWARENESS: DecisionAwarenessModel = {
  hasAnalysisResult: true,
  influenceScore: 76,
  influenceLevel: 'High',
  interventionRequired: true,
  evaluationStatus: 'sample_preview',
  disclaimer:
    'This influence score reflects persuasive phrasing signals returned by the backend analysis engine. It is not a fraud probability, manipulation percentage, or product quality rating.',
  loadedMlModels: ['urgency_tfidf_logreg (sample)', 'scarcity_tfidf_logreg (sample)'],
  detectedTechniques: [
    {
      key: 'urgency',
      label: 'Urgency',
      status: 'detected',
      reason: 'Time-limited phrasing encourages rapid action before comparing alternatives.',
      triggerEvidence: ['Only 2 hours left', 'Offer ends tonight'],
      mlPrediction: 'detected',
      mlProbability: 0.89,
      isPendingVerification: false,
    },
    {
      key: 'scarcity',
      label: 'Scarcity',
      status: 'detected',
      reason: 'Low-stock claim frames availability as rapidly disappearing.',
      triggerEvidence: ['Only 3 left in stock'],
      mlPrediction: 'detected',
      mlProbability: 0.82,
      isPendingVerification: false,
    },
    {
      key: 'emotional_appeal',
      label: 'Emotional Appeal',
      status: 'detected',
      reason: 'Aspirational wording connects the product to confidence and glowing skin.',
      triggerEvidence: ['Transform your confidence overnight'],
      mlPrediction: null,
      mlProbability: null,
      isPendingVerification: false,
    },
  ],
  pendingVerification: [
    {
      key: 'fake_discount',
      label: 'Fake Discount',
      status: 'needs_verification',
      reason: 'Comparable historical price records are required to verify the ₹4,999 reference price.',
      triggerEvidence: ['50% off MRP ₹4,999'],
      mlPrediction: null,
      mlProbability: null,
      isPendingVerification: true,
    },
  ],
  allTechniques: [],
};

export const PREVIEW_SAMPLE_EXPOSURE: RepeatedExposureEvidence = {
  status: 'unavailable',
  matchCount: 0,
  exposureTypes: [],
  note: 'Repeated product exposure data unavailable',
};

export const PREVIEW_SAMPLE_VOICE_BY_LANGUAGE: Partial<
  Record<SupportedLanguage, BackendVoiceResponse>
> = {
  en: {
    language: 'en',
    locale: 'en-IN',
    influence_score: 76,
    intervention_required: true,
    voice_message:
      'Sample preview message: Pause for a moment before deciding. This advertisement uses urgency and low-stock cues alongside an unverified discount claim.',
    source: 'sample_preview',
    detected_techniques: ['urgency', 'scarcity', 'emotional_appeal'],
    validation_status: null,
    validation_reason: null,
  },
};

export const PREVIEW_SAMPLE_DECISION_HISTORY: DecisionHistoryItem[] = [
  {
    id: 'sample-decision-1',
    decisionId: 501,
    investigationId: 1038,
    productName: 'Solace Herbal Sleep Drops (Fictional Sample)',
    decision: 'POSTPONED',
    reflection: 'Wanted to compare ingredient lists and pricing with a pharmacist first.',
    timestamp: '2026-12-14T10:15:00Z',
  },
  {
    id: 'sample-decision-2',
    decisionId: 502,
    investigationId: 1031,
    productName: 'PulseMax Smart Band (Fictional Sample)',
    decision: 'NOT_PURCHASED',
    reflection: 'Countdown timer pushed urgency; realised my current watch still works fine.',
    timestamp: '2026-12-10T16:40:00Z',
  },
];
