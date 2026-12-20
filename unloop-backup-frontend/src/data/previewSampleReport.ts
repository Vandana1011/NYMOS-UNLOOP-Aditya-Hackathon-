import type {UnifiedInvestigationReportModel} from '@/src/types/investigation';

/**
 * STRICTLY ISOLATED, FICTIONAL SAMPLE REPORT FOR DEV-ONLY VISUAL INSPECTION.
 *
 * - Never imported in production bundles (gated by import.meta.env.DEV).
 * - Never stored in InvestigationContext or submitted to any backend API.
 * - Prominently marked with `isSample: true`.
 */
export const FICTIONAL_PREVIEW_SAMPLE_REPORT: UnifiedInvestigationReportModel = {
  investigationId: null,
  createdAt: null,
  sourceType: 'text',
  isSample: true,
  extracted: {
    productName: {value: 'Sample Herbal Glow Elixir (Fictional)', provenance: 'user_entered'},
    brand: {value: 'Example Botanicals (Fictional)', provenance: 'ocr_extracted'},
    category: {value: 'Skincare', provenance: 'user_entered'},
    variant: {value: '30 ml dropper', provenance: 'ocr_extracted'},
    quantity: {value: '30 ml', provenance: 'ocr_extracted'},
    manufacturer: {value: '', provenance: 'unavailable'},
    claimText: {
      value:
        'Only 3 bottles left! Hurry — clinically proven to brighten skin overnight. 50% off ends in 2 hours.',
      provenance: 'user_entered',
    },
    ingredients: {value: 'Aqua, Niacinamide, Vitamin C derivative', provenance: 'ocr_extracted'},
    nutrition: {value: '', provenance: 'unavailable'},
    barcode: {value: '', provenance: 'unavailable'},
    fssaiLicence: {value: '', provenance: 'unavailable'},
    originalPrice: {value: '1200', provenance: 'user_entered'},
    offerPrice: {value: '600', provenance: 'user_entered'},
    buyQuantity: {value: '1', provenance: 'user_entered'},
    getQuantity: {value: '0', provenance: 'user_entered'},
    countdownObserved: {value: '', provenance: 'unavailable'},
    sourceUrl: {value: '', provenance: 'unavailable'},
    sourceType: 'text',
  },
  identityComparison: {
    status: 'Sample preview only',
    matchingFields: ['Product name', 'Volume (30 ml)'],
    discrepancies: ['Manufacturer name unavailable on submitted label'],
    note: 'Fictional sample comparing submitted fields; does not verify product authenticity.',
  },
  influenceScore: 68,
  influenceLevel: 'Moderate–High (Sample)',
  interventionRequired: true,
  persuasionTechniques: [
    {
      name: 'Urgency',
      status: 'detected',
      explanation: 'Time-pressure wording encourages an immediate purchase decision.',
      triggers: [{text: 'Hurry'}, {text: 'ends in 2 hours'}],
    },
    {
      name: 'Scarcity',
      status: 'detected',
      explanation: 'Low-inventory phrasing suggests limited availability.',
      triggers: [{text: 'Only 3 bottles left'}],
    },
    {
      name: 'FOMO',
      status: 'not_detected',
      triggers: [],
    },
    {
      name: 'Social Proof',
      status: 'not_detected',
      triggers: [],
    },
    {
      name: 'Emotional Appeal',
      status: 'unavailable',
      triggers: [],
    },
    {
      name: 'Fake Discount',
      status: 'pending_verification',
      explanation:
        'A 50% discount is advertised, but historical price records are required before assessing whether the discount is misleading.',
      triggers: [{text: '50% off'}],
    },
  ],
  claims: [
    {
      claimText: 'Clinically proven to brighten skin overnight.',
      classification: 'Needs verification',
      explanation:
        'Sample entry demonstrating how an unverified efficacy claim appears when supporting documentation is not attached.',
      missingInformation: ['Published clinical study citation', 'Test sample size and duration'],
      contradictions: [],
      recommendedActions: [
        'Request trial documentation directly from the manufacturer before purchasing.',
      ],
    },
  ],
  evidenceState: 'no_evidence_found',
  evidenceItems: [],
  historicalPriceStatus: 'unavailable',
  historicalPriceSummary: null,
  countdownStatus: 'unavailable',
  visualAnchorStatus: 'unavailable',
  claimHerd: {
    status: 'available',
    repeatedClaimsCount: 1,
    batchSize: 1,
    summaryText: 'Sample batch contains 1 submitted claim record only.',
    items: [],
  },
  voiceMessage:
    'Sample preview message: Take a moment to pause before purchasing. Check whether independent evidence supports the advertised claim.',
  rawRecord: null,
};
