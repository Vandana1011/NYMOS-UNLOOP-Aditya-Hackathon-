import {isFoodCategory} from '@/src/services/extractionAdapter';
import type {IntelligenceAnalyzeResponse, InvestigationRecord} from '@/src/types/api.types';
import type {
  ClaimEvidenceItem,
  ClaimVerificationBucket,
  EvidenceAssessmentState,
  EvidenceLibraryState,
  EvidenceLookupViewModel,
  EvidenceReferenceItem,
  IdentityComparisonRow,
  ProductIdentityViewModel,
} from '@/src/types/evidence';

/**
 * Pure mapper converting confirmed FastAPI `InvestigationRecord` and
 * `IntelligenceAnalyzeResponse` objects into the Evidence Lookup view model.
 *
 * Strict truthfulness rules:
 * - Reads only fields actually returned by the backend.
 * - Never fabricates evidence passages, citations, IDs, or verification counts.
 * - Never converts vector similarity scores into authenticity or truth percentages.
 * - Distinguishes no_evidence_found from source_unavailable and ids_only metadata.
 * - Analyzes at most the single claim_text per current POST /intelligence/analyze response.
 */

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function asStringOrNumber(value: unknown): string | number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  return asString(value);
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const results: string[] = [];
  for (const item of value) {
    if (typeof item === 'string' && item.trim().length > 0) {
      results.push(item.trim());
    } else {
      const obj = asRecord(item);
      const label = asString(obj?.label ?? obj?.text ?? obj?.description ?? obj?.field ?? obj?.name);
      if (label) results.push(label);
    }
  }
  return results;
}

const REASON_CODE_LABELS: Record<string, string> = {
  EVIDENCE_SUPPORTS: 'Retrieved evidence supports the claim',
  SUPPORTED_BY_EVIDENCE: 'Retrieved evidence supports the claim',
  EVIDENCE_CONTRADICTS: 'Retrieved evidence contradicts the claim',
  CONTRADICTORY_EVIDENCE: 'Retrieved evidence contradicts the claim',
  CONFLICTING_EVIDENCE: 'Retrieved sources contain conflicting statements',
  INSUFFICIENT_EVIDENCE: 'Available information is insufficient to verify this claim',
  INSUFFICIENT_INFORMATION: 'Available information is insufficient to verify this claim',
  NO_EVIDENCE_FOUND: 'No matching regulatory or product evidence was found',
  NO_MATCHING_REGULATION: 'No matching regulatory passage was retrieved',
  SOURCE_UNAVAILABLE: 'The evidence source could not be reached during retrieval',
  RETRIEVAL_UNAVAILABLE: 'The evidence source could not be reached during retrieval',
  IDENTITY_MISMATCH: 'Submitted product details differ from the reference record',
  PRODUCT_IDENTITY_MISMATCH: 'Submitted product details differ from the reference record',
  APPLICABILITY_UNCERTAIN: 'It is uncertain whether the retrieved rule applies to this product',
  MISSING_REGULATORY_ID: 'Regulatory licence or identifier was not provided',
  MISSING_PRODUCT_CONTEXT: 'Additional product context is needed before verification',
};

export function humanizeReasonCode(rawCode: string | null): string | null {
  if (!rawCode) return null;
  const upper = rawCode.trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (REASON_CODE_LABELS[upper]) {
    return REASON_CODE_LABELS[upper];
  }
  // Safe readable formatting without inventing legal conclusions
  const cleaned = rawCode
    .trim()
    .replace(/[_-]+/g, ' ')
    .toLowerCase();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function classifyClaimBucket(rawStatus: string | null): ClaimVerificationBucket {
  const value = rawStatus?.toLowerCase() ?? '';
  if (!value) return 'unavailable';
  if (value.includes('misleading') || value.includes('contradict') || value.includes('unsupported')) {
    return 'likely_misleading';
  }
  if (value.includes('supported') || value.includes('verified_true')) {
    return 'supported';
  }
  if (
    value.includes('needs') ||
    value.includes('verification') ||
    value.includes('unverified') ||
    value.includes('insufficient') ||
    value.includes('conflict') ||
    value.includes('uncertain') ||
    value.includes('pending')
  ) {
    return 'needs_verification';
  }
  return 'unavailable';
}

function resolveAssessmentState(
  claim: Record<string, unknown>,
  rawStatus: string | null,
  reasonCode: string | null,
  evidenceStatus: string | null,
  contradictions: string[],
): EvidenceAssessmentState {
  const combined = `${rawStatus ?? ''} ${reasonCode ?? ''} ${evidenceStatus ?? ''}`.toLowerCase();

  if (combined.includes('source_unavailable') || combined.includes('retrieval_unavailable') || combined.includes('unavailable')) {
    if (evidenceStatus?.toLowerCase().includes('unavailable') || reasonCode?.toLowerCase().includes('unavailable')) {
      return 'source_unavailable';
    }
  }
  if (combined.includes('identity_mismatch') || combined.includes('mismatch')) {
    return 'identity_mismatch';
  }
  if (combined.includes('applicability')) {
    return 'applicability_uncertain';
  }
  if (combined.includes('conflict')) {
    return 'conflicting_evidence';
  }
  if (combined.includes('contradict') || combined.includes('likely misleading') || contradictions.length > 0) {
    return 'contradicts_claim';
  }
  if (combined.includes('no_evidence') || combined.includes('no evidence')) {
    return 'no_evidence_found';
  }
  if (combined.includes('supported')) {
    return 'supports_claim';
  }
  if (
    combined.includes('insufficient') ||
    combined.includes('needs') ||
    combined.includes('unverified')
  ) {
    return 'insufficient_information';
  }

  // Fallback based on whether evidence arrays were absent
  if (claim.evidence === undefined && claim.sources === undefined && claim.regulatory_evidence === undefined) {
    return 'source_unavailable';
  }
  return 'insufficient_information';
}

function mapEvidenceEntry(
  raw: unknown,
  index: number,
  prefix: string,
  fallbackCategory: string | null,
): EvidenceReferenceItem | null {
  if (typeof raw === 'string' && raw.trim().length > 0) {
    const idValue = raw.trim();
    return {
      id: `${prefix}-id-${index}`,
      evidenceId: idValue,
      title: null,
      authority: null,
      passage: null,
      url: null,
      pageNumber: null,
      retrievalDate: null,
      verificationStatus: null,
      productCategory: fallbackCategory,
      isMetadataUnavailable: true,
      similarityNote: null,
    };
  }

  const obj = asRecord(raw);
  if (!obj) return null;

  const evidenceId = asString(obj.evidence_id ?? obj.id ?? obj.reference_id);
  const title = asString(obj.title ?? obj.source_title ?? obj.document_title ?? obj.name);
  const authority = asString(obj.authority ?? obj.source_authority ?? obj.publisher ?? obj.regulator);
  const passage = asString(obj.passage ?? obj.excerpt ?? obj.snippet ?? obj.relevant_passage ?? obj.text);
  const url = asString(obj.url ?? obj.source_url);
  const pageNumber = asStringOrNumber(obj.page_number ?? obj.page);
  const retrievalDate = asString(obj.retrieval_date ?? obj.retrieved_at ?? obj.date);
  const verificationStatus = asString(obj.verification_status ?? obj.status);
  const productCategory = asString(obj.product_category ?? obj.category) ?? fallbackCategory;

  // Never display similarity as authenticity or truth percentage
  const hasSimilarity =
    typeof obj.similarity_score === 'number' ||
    typeof obj.similarity === 'number' ||
    typeof obj.vector_score === 'number';
  const similarityNote = hasSimilarity
    ? 'Semantic match returned by vector retrieval (similarity is not proof of claim validity).'
    : null;

  const hasAnyMetadata = Boolean(title || authority || passage || url);

  return {
    id: evidenceId ? `${prefix}-${evidenceId}-${index}` : `${prefix}-${index}`,
    evidenceId,
    title,
    authority,
    passage,
    url,
    pageNumber,
    retrievalDate,
    verificationStatus,
    productCategory,
    isMetadataUnavailable: !hasAnyMetadata,
    similarityNote,
  };
}

function formatObjectValue(value: unknown): string | null {
  if (typeof value === 'string') return value.trim() || null;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) {
    const items = value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
    return items.length > 0 ? items.join(', ') : null;
  }
  return null;
}

const IDENTITY_FIELD_LABELS: Record<string, string> = {
  product_name: 'Product name',
  brand: 'Brand',
  category: 'Category',
  variant: 'Variant',
  quantity: 'Quantity',
  net_quantity: 'Net quantity',
  manufacturer: 'Manufacturer',
  barcode: 'Barcode',
  ean: 'Barcode (EAN)',
  upc: 'Barcode (UPC)',
  fssai_licence: 'FSSAI licence',
  fssai_license: 'FSSAI licence',
  fssai_number: 'FSSAI licence',
  ingredients: 'Ingredients',
  country_of_origin: 'Country of origin',
};

function labelIdentityField(key: string): string {
  const normalized = key.toLowerCase();
  if (IDENTITY_FIELD_LABELS[normalized]) {
    return IDENTITY_FIELD_LABELS[normalized];
  }
  const readable = key.replace(/[_-]+/g, ' ').trim();
  return readable.charAt(0).toUpperCase() + readable.slice(1);
}

function buildIdentityComparisonRows(
  identity: Record<string, unknown>,
  matchingFields: string[],
  discrepancies: string[],
): IdentityComparisonRow[] {
  const submitted = asRecord(
    identity.submitted_product ?? identity.submitted ?? identity.product_identity,
  );
  const reference = asRecord(
    identity.reference_product ?? identity.reference ?? identity.product_reference,
  );

  // Use explicit comparison array if backend returns structured rows
  if (Array.isArray(identity.field_comparisons)) {
    const structuredRows: IdentityComparisonRow[] = [];
    identity.field_comparisons.forEach((raw) => {
      const obj = asRecord(raw);
      if (!obj) return;
      const fieldKey = asString(obj.field ?? obj.name);
      if (!fieldKey) return;
      const submittedValue = formatObjectValue(obj.submitted ?? obj.submitted_value);
      const referenceValue = formatObjectValue(obj.reference ?? obj.reference_value);
      const rawMatch = asString(obj.status)?.toLowerCase() ?? '';
      let status: IdentityComparisonRow['status'] = 'unknown';
      if (rawMatch.includes('match')) status = 'match';
      else if (rawMatch.includes('mismatch') || rawMatch.includes('discrepanc') || rawMatch.includes('differ')) {
        status = 'discrepancy';
      } else if (!submittedValue || !referenceValue) {
        status = 'missing';
      }
      structuredRows.push({
        field: labelIdentityField(fieldKey),
        submittedValue,
        referenceValue,
        status,
      });
    });
    if (structuredRows.length > 0) return structuredRows;
  }

  if (!submitted && !reference) {
    return [];
  }

  const allKeys = Array.from(
    new Set([...Object.keys(submitted ?? {}), ...Object.keys(reference ?? {})]),
  );

  const normList = (arr: string[]) => arr.map((item) => item.toLowerCase());
  const matchSet = normList(matchingFields);
  const diffSet = normList(discrepancies);

  return allKeys.map((key) => {
    const submittedValue = formatObjectValue(submitted?.[key]);
    const referenceValue = formatObjectValue(reference?.[key]);
    const fieldLabel = labelIdentityField(key);
    const keyLower = key.toLowerCase();
    const labelLower = fieldLabel.toLowerCase();

    let status: IdentityComparisonRow['status'] = 'unknown';
    if (diffSet.some((d) => d.includes(keyLower) || d.includes(labelLower))) {
      status = 'discrepancy';
    } else if (matchSet.some((m) => m.includes(keyLower) || m.includes(labelLower))) {
      status = 'match';
    } else if (!submittedValue || !referenceValue) {
      status = 'missing';
    } else if (submittedValue.toLowerCase() === referenceValue.toLowerCase()) {
      status = 'match';
    } else {
      status = 'discrepancy';
    }

    return {
      field: fieldLabel,
      submittedValue,
      referenceValue,
      status,
    };
  });
}

function emptyProductIdentity(category: string | null): ProductIdentityViewModel {
  return {
    available: false,
    status: null,
    summaryNote: null,
    comparisonRows: [],
    matchingFields: [],
    discrepancies: [],
    missingInformation: [],
    barcodeStatus: null,
    fssaiStatus: null,
    fssaiApplicable: isFoodCategory(category ?? ''),
    regulatoryEvidence: [],
    recommendedFallbackSearches: [],
  };
}

export function buildEmptyEvidenceViewModel(): EvidenceLookupViewModel {
  return {
    hasActiveInvestigation: false,
    hasAnalysisResult: false,
    isSample: false,
    meta: {
      investigationId: null,
      productName: null,
      category: null,
      sourceType: null,
      sourceUrl: null,
      createdAt: null,
    },
    summaryCounts: {
      supported: 0,
      needsVerification: 0,
      likelyMisleading: 0,
      totalAnalyzed: 0,
    },
    claims: [],
    evidenceLibraryState: 'source_unavailable',
    evidenceItems: [],
    idOnlyReferences: [],
    extractedEvidenceItems: [],
    productIdentity: emptyProductIdentity(null),
    claimSearchHint: null,
  };
}

export function mapBackendToEvidenceViewModel(
  record: InvestigationRecord | null,
  analysis: IntelligenceAnalyzeResponse | null,
): EvidenceLookupViewModel {
  if (!record && !analysis) {
    return buildEmptyEvidenceViewModel();
  }

  const claimAnalysis = asRecord(analysis?.claim_analysis);
  const identityAnalysis = asRecord(analysis?.product_identity_analysis);
  const submittedIdentity = asRecord(
    identityAnalysis?.submitted_product ?? identityAnalysis?.submitted ?? identityAnalysis?.product_identity,
  );

  const productName =
    asString(record?.product_name) ??
    asString(submittedIdentity?.product_name) ??
    asString(claimAnalysis?.product_name) ??
    null;

  const category =
    asString(record?.category) ??
    asString(submittedIdentity?.category) ??
    asString(claimAnalysis?.product_category ?? claimAnalysis?.category) ??
    null;

  const sourceUrl = asString(record?.product_url) ?? null;
  const sourceType =
    asString(record?.source_type) ??
    (sourceUrl ? 'URL' : asString(record?.claim_text) ? 'Text' : null);

  const meta = {
    investigationId:
      typeof record?.investigation_id === 'number' && record.investigation_id > 0
        ? record.investigation_id
        : null,
    productName,
    category,
    sourceType,
    sourceUrl,
    createdAt: asString(record?.created_at),
  };

  if (!analysis) {
    return {
      ...buildEmptyEvidenceViewModel(),
      hasActiveInvestigation: true,
      hasAnalysisResult: false,
      meta,
      productIdentity: emptyProductIdentity(category),
    };
  }

  // Parse regulatory evidence items from claim_analysis (strictly backend-supplied)
  const rawEvidenceList = Array.isArray(claimAnalysis?.regulatory_evidence)
    ? claimAnalysis.regulatory_evidence
    : Array.isArray(claimAnalysis?.evidence)
      ? claimAnalysis.evidence
      : Array.isArray(claimAnalysis?.sources)
        ? claimAnalysis.sources
        : null;

  const rawEvidenceIds = Array.isArray(claimAnalysis?.evidence_ids)
    ? claimAnalysis.evidence_ids
        .map((id) => (typeof id === 'string' || typeof id === 'number' ? String(id).trim() : ''))
        .filter(Boolean)
    : [];

  const mappedEvidence: EvidenceReferenceItem[] = (rawEvidenceList ?? [])
    .map((entry, idx) => mapEvidenceEntry(entry, idx, 'reg', category))
    .filter((item): item is EvidenceReferenceItem => item !== null);

  // If backend gave evidence_ids without full metadata, list them clearly without fabricating details
  const existingIds = new Set(mappedEvidence.map((item) => item.evidenceId).filter(Boolean));
  const idOnlyReferences = rawEvidenceIds.filter((id) => !existingIds.has(id));

  const evidenceStatusStr = asString(claimAnalysis?.evidence_status)?.toLowerCase() ?? '';
  let evidenceLibraryState: EvidenceLibraryState;
  if (mappedEvidence.some((item) => !item.isMetadataUnavailable)) {
    evidenceLibraryState = 'available';
  } else if (mappedEvidence.length > 0 || idOnlyReferences.length > 0) {
    evidenceLibraryState = 'ids_only';
  } else if (
    evidenceStatusStr.includes('unavailable') ||
    (rawEvidenceList === null && idOnlyReferences.length === 0)
  ) {
    evidenceLibraryState = 'source_unavailable';
  } else {
    evidenceLibraryState = 'no_evidence_found';
  }

  // Parse extracted product evidence when returned separately
  const rawExtractedEvidence = Array.isArray(analysis.extracted_evidence)
    ? analysis.extracted_evidence
    : Array.isArray(claimAnalysis?.extracted_evidence)
      ? claimAnalysis.extracted_evidence
      : [];

  const extractedEvidenceItems = rawExtractedEvidence
    .map((entry, idx) => mapEvidenceEntry(entry, idx, 'ext', category))
    .filter((item): item is EvidenceReferenceItem => item !== null);

  // Build single claim analysis card (current endpoint analyzes one claim_text per request)
  const claims: ClaimEvidenceItem[] = [];
  const claimText = asString(claimAnalysis?.claim_text) ?? asString(record?.claim_text);

  if (claimAnalysis && claimText) {
    const claimStatus =
      asString(claimAnalysis.classification ?? claimAnalysis.verdict ?? claimAnalysis.status);
    const reasonCode = asString(claimAnalysis.reason_code);
    const contradictions = asStringArray(claimAnalysis.contradictions);
    const missingInformation = asStringArray(claimAnalysis.missing_information);
    const recommendedActions = asStringArray(claimAnalysis.recommended_actions);
    const supportingEvidenceRefs = Array.from(
      new Set([
        ...asStringArray(claimAnalysis.supporting_evidence_refs ?? claimAnalysis.evidence_refs),
        ...rawEvidenceIds,
        ...mappedEvidence
          .map((item) => item.evidenceId ?? item.title)
          .filter((val): val is string => Boolean(val)),
      ]),
    );

    claims.push({
      id: 'claim-primary',
      claimText,
      claimType: asString(claimAnalysis.claim_type ?? claimAnalysis.type),
      claimStatus,
      bucket: classifyClaimBucket(claimStatus),
      assessmentState: resolveAssessmentState(
        claimAnalysis,
        claimStatus,
        reasonCode,
        asString(claimAnalysis.evidence_status),
        contradictions,
      ),
      explanation: asString(claimAnalysis.explanation ?? claimAnalysis.summary),
      reasonCode,
      reasonLabel: humanizeReasonCode(reasonCode),
      supportingEvidenceRefs,
      contradictions,
      missingInformation,
      recommendedActions,
      verificationStatus: asString(claimAnalysis.verification_status),
    });
  }

  const summaryCounts = {
    supported: claims.filter((c) => c.bucket === 'supported').length,
    needsVerification: claims.filter((c) => c.bucket === 'needs_verification').length,
    likelyMisleading: claims.filter((c) => c.bucket === 'likely_misleading').length,
    totalAnalyzed: claims.filter((c) => c.bucket !== 'unavailable').length,
  };

  // Product Identity Analysis mapping
  let productIdentity: ProductIdentityViewModel;
  if (identityAnalysis) {
    const matchingFields = asStringArray(identityAnalysis.matching_fields);
    const discrepancies = asStringArray(identityAnalysis.discrepancies);
    const missingInformation = asStringArray(identityAnalysis.missing_information);
    const comparisonRows = buildIdentityComparisonRows(
      identityAnalysis,
      matchingFields,
      discrepancies,
    );
    const identityRegRaw = Array.isArray(identityAnalysis.regulatory_evidence)
      ? identityAnalysis.regulatory_evidence
      : [];
    const identityRegItems = identityRegRaw
      .map((entry, idx) => mapEvidenceEntry(entry, idx, 'id-reg', category))
      .filter((item): item is EvidenceReferenceItem => item !== null);

    const fssaiApplicable =
      typeof identityAnalysis.fssai_applicable === 'boolean'
        ? identityAnalysis.fssai_applicable
        : isFoodCategory(category ?? '');

    productIdentity = {
      available: true,
      status: asString(identityAnalysis.status),
      summaryNote: asString(identityAnalysis.note ?? identityAnalysis.explanation ?? identityAnalysis.summary),
      comparisonRows,
      matchingFields,
      discrepancies,
      missingInformation,
      barcodeStatus: asString(identityAnalysis.barcode_status ?? identityAnalysis.barcode_availability),
      fssaiStatus: asString(
        identityAnalysis.fssai_status ??
          identityAnalysis.fssai_licence_status ??
          identityAnalysis.fssai_availability,
      ),
      fssaiApplicable,
      regulatoryEvidence: identityRegItems,
      recommendedFallbackSearches: asStringArray(
        identityAnalysis.recommended_fallback_searches ?? identityAnalysis.fallback_searches,
      ),
    };
  } else {
    productIdentity = emptyProductIdentity(category);
  }

  return {
    hasActiveInvestigation: true,
    hasAnalysisResult: true,
    isSample: false,
    meta,
    summaryCounts,
    claims,
    evidenceLibraryState,
    evidenceItems: mappedEvidence,
    idOnlyReferences,
    extractedEvidenceItems,
    productIdentity,
    claimSearchHint: claimText,
  };
}
