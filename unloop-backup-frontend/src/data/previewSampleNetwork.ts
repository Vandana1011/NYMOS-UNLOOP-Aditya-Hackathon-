import type {InfluenceNetworkViewModel} from '@/src/types/influenceNetwork';
import {DEFAULT_CLAIM_HERD_SCOPE, shortenClaimSignature} from '@/src/utils/influenceNetworkViewModel';

/**
 * Development-only fictional aggregate sample for visual inspection of the
 * Influence Network & Claim Herd Radar inside /preview/influence-network.
 *
 * Strictly lazy-imported behind `import.meta.env.DEV`. Never stored in
 * InvestigationContext and never sent to the FastAPI backend.
 */
const sig1 = '9a4f8b2c71d6e503f4c8b19e2d7a0563c8e1f49a2b7d6051e3c9f8a4b2d1e07c';
const sig2 = '3c7e1a9d40b8f265e1a7c93d4f8b0216a5e9c3d7b1f40826e9a3c5d7f1b2048e';
const sig3 = 'f12d4b8a60e3c7951d4a8f2b6e0c3975b8d1e4a6c2f09735a1d8e4b6c9f2037a';
const sig4 = '6e8a0c2d4f1b3957a2c4e6f80b1d3579e0a2c4f68d1b3579c0e2a4f6b8d13579';

export const FICTIONAL_PREVIEW_NETWORK: InfluenceNetworkViewModel = {
  hasActiveInvestigation: true,
  hasAnalysisResult: true,
  hasClaimHerdData: true,
  isSample: true,
  investigationId: null,
  productName: 'Fictional Sample Batch',
  scope: DEFAULT_CLAIM_HERD_SCOPE,
  summary: {
    recordsReceived: 18,
    recordsEligible: 16,
    recordsExcluded: 2,
    totalClaimGroups: 4,
    repeatedClaimGroups: 3,
  },
  claimGroups: [
    {
      id: 'preview-group-1',
      claimSignature: sig1,
      shortSignature: shortenClaimSignature(sig1),
      regulatoryKey: 'ASCI::cosmetics_instant_results',
      mappedAuthority: 'ASCI',
      mappedTopic: 'cosmetics instant results',
      occurrenceCount: 7,
      repeatedClaim: true,
    },
    {
      id: 'preview-group-2',
      claimSignature: sig2,
      shortSignature: shortenClaimSignature(sig2),
      regulatoryKey: 'FSSAI::immunity_support',
      mappedAuthority: 'FSSAI',
      mappedTopic: 'immunity support',
      occurrenceCount: 5,
      repeatedClaim: true,
    },
    {
      id: 'preview-group-3',
      claimSignature: sig3,
      shortSignature: shortenClaimSignature(sig3),
      regulatoryKey: 'CCPA::limited_time_discount',
      mappedAuthority: 'CCPA',
      mappedTopic: 'limited time discount',
      occurrenceCount: 3,
      repeatedClaim: true,
    },
    {
      id: 'preview-group-4',
      claimSignature: sig4,
      shortSignature: shortenClaimSignature(sig4),
      regulatoryKey: null,
      mappedAuthority: null,
      mappedTopic: null,
      occurrenceCount: 1,
      repeatedClaim: false,
    },
  ],
  excludedRecords: [
    {
      id: 'excluded-1',
      detectedCategories: ['email', 'url'],
      reasonLabel: 'Email addresses, URLs',
    },
    {
      id: 'excluded-2',
      detectedCategories: ['phone'],
      reasonLabel: 'Phone numbers',
    },
  ],
  excludedCategoryCounts: {
    email: 1,
    phone: 1,
    aadhaar_like: 0,
    url: 1,
    social_handle: 0,
    other: 0,
  },
  trackingEvidence: {
    status: 'unavailable',
    nodes: [],
    edges: [],
  },
};
