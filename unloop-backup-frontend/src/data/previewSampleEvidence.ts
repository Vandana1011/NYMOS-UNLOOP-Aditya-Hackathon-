import type {EvidenceLookupViewModel} from '@/src/types/evidence';

/**
 * STRICTLY ISOLATED FICTIONAL SAMPLE DATA FOR DEV-ONLY PREVIEW INSPECTION.
 *
 * - Lazy-imported only behind `import.meta.env.DEV`.
 * - Never stored in InvestigationContext or submitted to any backend endpoint.
 * - Clearly labelled fictional so reviewers can inspect populated UI layouts
 *   before Vandana's FastAPI backend and Oracle Vector Search are connected.
 */
export const FICTIONAL_PREVIEW_EVIDENCE: EvidenceLookupViewModel = {
  hasActiveInvestigation: true,
  hasAnalysisResult: true,
  isSample: true,
  meta: {
    investigationId: null,
    productName: 'Sample Nutra Sip Drink (Fictional)',
    category: 'Packaged Beverage',
    sourceType: 'Text',
    sourceUrl: null,
    createdAt: null,
  },
  summaryCounts: {
    supported: 0,
    needsVerification: 1,
    likelyMisleading: 0,
    totalAnalyzed: 1,
  },
  claims: [
    {
      id: 'sample-claim-1',
      claimText: 'Clinically proven to double energy levels in 10 minutes.',
      claimType: 'Performance / Health efficacy (Sample)',
      claimStatus: 'Needs verification',
      bucket: 'needs_verification',
      assessmentState: 'insufficient_information',
      explanation:
        'Sample entry demonstrating how an efficacy claim appears when independent study details and official filings are missing.',
      reasonCode: 'INSUFFICIENT_EVIDENCE',
      reasonLabel: 'Available information is insufficient to verify this claim',
      supportingEvidenceRefs: ['SAMPLE-REF-001', 'SAMPLE-REF-002 (Metadata unavailable)'],
      contradictions: [],
      missingInformation: [
        'Published clinical study citation and sample size',
        'Complete nutrition facts panel from back packaging',
      ],
      recommendedActions: [
        'Request peer-reviewed substantiation directly from the manufacturer.',
        'Upload clear front and back packaging images to compare ingredient disclosures.',
      ],
      verificationStatus: 'Pending documentation (Sample)',
    },
  ],
  evidenceLibraryState: 'available',
  evidenceItems: [
    {
      id: 'sample-ev-1',
      evidenceId: 'SAMPLE-REF-001',
      title: 'Example Advertising Standards Guideline (Fictional Preview)',
      authority: 'ASCI',
      passage:
        'Sample passage illustrating expandable regulatory text: quantified performance claims in promotional material should be backed by adequate, verifiable substantiation available upon request.',
      url: 'https://example.org/sample-guideline',
      pageNumber: 12,
      retrievalDate: '2026-12-19',
      verificationStatus: 'Sample reference only',
      productCategory: 'Packaged Beverage',
      isMetadataUnavailable: false,
      similarityNote:
        'Semantic match returned by vector retrieval (similarity is not proof of claim validity).',
    },
  ],
  idOnlyReferences: ['SAMPLE-REF-002'],
  extractedEvidenceItems: [
    {
      id: 'sample-ext-1',
      evidenceId: 'SAMPLE-PACK-01',
      title: 'Submitted packaging claim line (Fictional)',
      authority: 'User submitted',
      passage: 'Front panel states "Instant Energy" with 250 ml serving quantity.',
      url: null,
      pageNumber: null,
      retrievalDate: null,
      verificationStatus: 'Unverified submission',
      productCategory: 'Packaged Beverage',
      isMetadataUnavailable: false,
      similarityNote: null,
    },
  ],
  productIdentity: {
    available: true,
    status: 'Partial match — discrepancies noted (Sample)',
    summaryNote:
      'Fictional comparison illustrating how submitted fields and reference records appear side by side. A discrepancy does not mean a product is counterfeit.',
    comparisonRows: [
      {
        field: 'Product name',
        submittedValue: 'Sample Nutra Sip Drink (Fictional)',
        referenceValue: 'Sample Nutra Sip Drink (Fictional)',
        status: 'match',
      },
      {
        field: 'Brand',
        submittedValue: 'Example Foods (Fictional)',
        referenceValue: 'Example Foods (Fictional)',
        status: 'match',
      },
      {
        field: 'Net quantity',
        submittedValue: '250 ml',
        referenceValue: '300 ml',
        status: 'discrepancy',
      },
      {
        field: 'Manufacturer',
        submittedValue: null,
        referenceValue: 'Example Beverage Works Pvt Ltd (Fictional)',
        status: 'missing',
      },
    ],
    matchingFields: ['Product name', 'Brand'],
    discrepancies: ['Net quantity differs between submitted label (250 ml) and reference record (300 ml)'],
    missingInformation: ['Manufacturer name missing from submitted details', 'Barcode image not provided'],
    barcodeStatus: 'Unavailable — not provided',
    fssaiStatus: 'Printed number not supplied (official verification unavailable)',
    fssaiApplicable: true,
    regulatoryEvidence: [],
    recommendedFallbackSearches: [
      'Search brand name with exact net quantity (250 ml vs 300 ml)',
      'Verify official FSSAI licence registry record independently for food/beverage items',
    ],
  },
  claimSearchHint: 'Clinically proven to double energy levels in 10 minutes.',
};
