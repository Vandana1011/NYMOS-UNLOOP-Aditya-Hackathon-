import type {PsychologicalBehaviourViewModel} from '@/src/types/persuasion';
import {TECHNIQUE_DEFINITIONS} from '@/src/utils/persuasionViewModel';

/**
 * STRICTLY ISOLATED FICTIONAL SAMPLE DATA FOR DEV-ONLY PREVIEW INSPECTION.
 *
 * - Lazy-imported strictly inside `import.meta.env.DEV`.
 * - Never stored in InvestigationContext or submitted to any backend API.
 * - Clearly labelled fictional for visual layout review only.
 */
const SAMPLE_AD_TEXT =
  'Only 3 packs left! Hurry, offer ends tonight — don’t miss out. Loved by thousands for restoring your confidence. Was ₹1,200, now ₹599!';

export const FICTIONAL_PREVIEW_PERSUASION: PsychologicalBehaviourViewModel = {
  hasActiveInvestigation: true,
  hasAnalysisResult: true,
  isSample: true,
  meta: {
    investigationId: null,
    productName: 'Sample Radiance Pack (Fictional)',
    sourceType: 'Text',
  },
  advertisementText: SAMPLE_AD_TEXT,
  influenceScore: 72,
  influenceLevel: 'Moderate–High (Fictional Sample)',
  interventionRequired: true,
  evaluationStatus: 'Sample preview only — no live evaluation metrics attached',
  evaluationReport: null,
  voiceMessage:
    'Sample companion note: Take a short pause before buying. Compare the offer against actual product details and independent pricing.',
  techniques: TECHNIQUE_DEFINITIONS.map((def) => {
    switch (def.key) {
      case 'urgency':
        return {
          ...def,
          backendMethod: 'TF-IDF + Logistic Regression + deterministic rules (Sample)',
          status: 'detected',
          explanation: 'Time-limited wording encourages acting right away.',
          scoreContribution: null,
          triggers: [
            {id: 's-u-1', techniqueKey: 'urgency', techniqueLabel: 'Urgency', text: 'Hurry', start: 19, end: 24},
            {id: 's-u-2', techniqueKey: 'urgency', techniqueLabel: 'Urgency', text: 'offer ends tonight', start: 26, end: 44},
          ],
          relevantEvidence: [],
          missingInformation: [],
          pendingNote: null,
        };
      case 'scarcity':
        return {
          ...def,
          backendMethod: 'TF-IDF + Logistic Regression + deterministic rules (Sample)',
          status: 'detected',
          explanation: 'Low-inventory phrasing signals limited availability.',
          scoreContribution: null,
          triggers: [
            {id: 's-s-1', techniqueKey: 'scarcity', techniqueLabel: 'Scarcity', text: 'Only 3 packs left', start: 0, end: 17},
          ],
          relevantEvidence: [],
          missingInformation: [],
          pendingNote: null,
        };
      case 'fomo':
        return {
          ...def,
          backendMethod: 'Rule-based analysis (Sample)',
          status: 'detected',
          explanation: 'Exclusion phrasing highlights the possibility of missing an opportunity.',
          scoreContribution: null,
          triggers: [
            {id: 's-f-1', techniqueKey: 'fomo', techniqueLabel: 'FOMO', text: 'don’t miss out', start: 47, end: 61},
          ],
          relevantEvidence: [],
          missingInformation: [],
          pendingNote: null,
        };
      case 'social_proof':
        return {
          ...def,
          backendMethod: 'Rule-based analysis (Sample)',
          status: 'needs_review',
          explanation: 'Popularity statement appears without verifiable customer count or timeframe.',
          scoreContribution: null,
          triggers: [
            {id: 's-sp-1', techniqueKey: 'social_proof', techniqueLabel: 'Social Proof', text: 'Loved by thousands', start: 63, end: 81},
          ],
          relevantEvidence: [],
          missingInformation: ['Independent source or verified review count'],
          pendingNote: null,
        };
      case 'emotional_appeal':
        return {
          ...def,
          backendMethod: 'Rule-based analysis (Sample)',
          status: 'detected',
          explanation: 'Connects the purchase to personal confidence rather than product specs.',
          scoreContribution: null,
          triggers: [
            {id: 's-ea-1', techniqueKey: 'emotional_appeal', techniqueLabel: 'Emotional Appeal', text: 'restoring your confidence', start: 86, end: 111},
          ],
          relevantEvidence: [],
          missingInformation: [],
          pendingNote: null,
        };
      case 'fake_discount':
        return {
          ...def,
          backendMethod: 'Evidence-based verification logic (Sample)',
          status: 'needs_verification',
          explanation: 'A reference price is advertised, but historical price records are unavailable.',
          scoreContribution: null,
          triggers: [
            {id: 's-fd-1', techniqueKey: 'fake_discount', techniqueLabel: 'Fake Discount', text: 'Was ₹1,200, now ₹599', start: 113, end: 133},
          ],
          relevantEvidence: [],
          missingInformation: ['Comparable historical price observations and dates'],
          pendingNote:
            'Historical price evidence is not currently passed by POST /intelligence/analyze. Verification remains pending until the price-history adapter is integrated.',
        };
    }
  }),
  allTriggers: [
    {id: 's-s-1', techniqueKey: 'scarcity', techniqueLabel: 'Scarcity', text: 'Only 3 packs left', start: 0, end: 17},
    {id: 's-u-1', techniqueKey: 'urgency', techniqueLabel: 'Urgency', text: 'Hurry', start: 19, end: 24},
    {id: 's-u-2', techniqueKey: 'urgency', techniqueLabel: 'Urgency', text: 'offer ends tonight', start: 26, end: 44},
    {id: 's-f-1', techniqueKey: 'fomo', techniqueLabel: 'FOMO', text: 'don’t miss out', start: 47, end: 61},
    {id: 's-sp-1', techniqueKey: 'social_proof', techniqueLabel: 'Social Proof', text: 'Loved by thousands', start: 63, end: 81},
    {id: 's-ea-1', techniqueKey: 'emotional_appeal', techniqueLabel: 'Emotional Appeal', text: 'restoring your confidence', start: 86, end: 111},
    {id: 's-fd-1', techniqueKey: 'fake_discount', techniqueLabel: 'Fake Discount', text: 'Was ₹1,200, now ₹599', start: 113, end: 133},
  ],
  priceAnchor: {
    advertisedOriginalPrice: '₹1,200',
    offerPrice: '₹599',
    comparableHistoricalPrices: [],
    strikethroughEvidence: 'Strikethrough claim shown in text (unverified visually)',
    countdownObservation: 'Unavailable — automated countdown capture not connected',
    visualAnchorDiscrepancy: 'Pending comparable historical price records',
    verificationStatus: 'pending_adapter',
  },
};
