import type {
  IntelligenceAnalyzeResponse,
  InvestigationRecord,
  SupportedLanguage,
} from '@/src/types/api.types';
import type {
  ClaimClassification,
  ClaimItemReport,
  EvidenceSourceItem,
  ExtractedInvestigationInfo,
  PersuasionTechniqueName,
  PersuasionTechniqueResult,
  PersuasionTriggerSpan,
  ProductIdentityComparison,
  TechniqueStatus,
  UnifiedInvestigationReportModel,
} from '@/src/types/investigation';
import {createEmptyExtractedInfo} from '@/src/services/extractionAdapter';

/**
 * Maps confirmed FastAPI responses into the UnifiedInvestigationReportModel.
 * Strictly reads properties returned by the backend — NEVER fabricates scores,
 * citations, trigger offsets, classifications, or fake evidence.
 */

export const ALL_PERSUASION_TECHNIQUES: readonly PersuasionTechniqueName[] = [
  'Urgency',
  'Scarcity',
  'FOMO',
  'Social Proof',
  'Emotional Appeal',
  'Fake Discount',
] as const;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => item.length > 0);
}

function normalizeClassification(raw: unknown): ClaimClassification {
  const value = asString(raw)?.toLowerCase() ?? '';
  if (value.includes('supported')) return 'Supported by evidence';
  if (value.includes('misleading')) return 'Likely misleading';
  if (value.includes('needs') || value.includes('verification') || value.includes('unverified')) {
    return 'Needs verification';
  }
  return 'Unavailable';
}

function normalizeTechniqueStatus(raw: unknown): TechniqueStatus {
  const value = asString(raw)?.toLowerCase() ?? '';
  if (value === 'detected' || value === 'true' || value === 'present') return 'detected';
  if (value.includes('pending')) return 'pending_verification';
  if (value === 'not_detected' || value === 'false' || value === 'absent') return 'not_detected';
  return 'unavailable';
}

function extractTriggers(raw: unknown): PersuasionTriggerSpan[] {
  if (!Array.isArray(raw)) return [];
  const results: PersuasionTriggerSpan[] = [];
  for (const entry of raw) {
    if (typeof entry === 'string' && entry.trim().length > 0) {
      results.push({text: entry.trim()});
    } else {
      const obj = asRecord(entry);
      const text = asString(obj?.text ?? obj?.phrase ?? obj?.match);
      if (text) {
        results.push({
          text,
          start: asNumber(obj?.start ?? obj?.start_offset) ?? undefined,
          end: asNumber(obj?.end ?? obj?.end_offset) ?? undefined,
        });
      }
    }
  }
  return results;
}

function extractVoiceMessage(
  voiceResponse: Record<string, unknown> | null,
  language: SupportedLanguage,
): string | null {
  if (!voiceResponse) return null;
  const localized = asString(voiceResponse[language]);
  if (localized) return localized;
  return (
    asString(voiceResponse.message) ??
    asString(voiceResponse.script) ??
    asString(voiceResponse.text) ??
    asString(voiceResponse.en) ??
    null
  );
}

/**
 * Builds an empty, honest report shell showing every section as unavailable
 * when no backend analysis response has been returned yet.
 */
export function buildEmptyReportModel(
  extracted: ExtractedInvestigationInfo,
  record: InvestigationRecord | null = null,
): UnifiedInvestigationReportModel {
  return {
    investigationId: record?.investigation_id ?? null,
    createdAt: record?.created_at ?? null,
    sourceType: extracted.sourceType,
    isSample: false,
    extracted,
    identityComparison: null,
    influenceScore: null,
    influenceLevel: null,
    interventionRequired: false,
    persuasionTechniques: ALL_PERSUASION_TECHNIQUES.map((name) => ({
      name,
      status: 'unavailable',
      triggers: [],
    })),
    claims: extracted.claimText.value.trim()
      ? [
          {
            claimText: extracted.claimText.value.trim(),
            classification: 'Unavailable',
            missingInformation: [],
            contradictions: [],
            recommendedActions: [],
          },
        ]
      : [],
    evidenceState: 'source_unavailable',
    evidenceItems: [],
    historicalPriceStatus: 'unavailable',
    historicalPriceSummary: null,
    countdownStatus: 'unavailable',
    visualAnchorStatus: 'unavailable',
    claimHerd: {
      status: 'unavailable',
      repeatedClaimsCount: null,
      batchSize: null,
      items: [],
    },
    voiceMessage: null,
    rawRecord: record,
  };
}

/**
 * Builds a UnifiedInvestigationReportModel purely from actual FastAPI
 * InvestigationRecord and IntelligenceAnalyzeResponse data.
 */
export function mapBackendResponseToReport(
  record: InvestigationRecord | null,
  analysis: IntelligenceAnalyzeResponse | null,
  extractedInput: ExtractedInvestigationInfo | undefined,
  language: SupportedLanguage,
): UnifiedInvestigationReportModel {
  const extracted = extractedInput ?? createEmptyExtractedInfo('text');
  if (!analysis) {
    return buildEmptyReportModel(extracted, record);
  }

  const persuasion = asRecord(analysis.persuasion_analysis);
  const claim = asRecord(analysis.claim_analysis);
  const herd = asRecord(analysis.claim_herd_analysis);
  const voice = asRecord(analysis.voice_response);
  const identity = asRecord(analysis.product_identity_analysis);

  const score = asNumber(persuasion?.influence_score ?? analysis.influence_score);
  const clampedScore = score !== null ? Math.max(0, Math.min(100, score)) : null;
  const influenceLevel = asString(persuasion?.influence_level ?? analysis.influence_level);
  const interventionRequired = Boolean(
    persuasion?.intervention_required ?? analysis.intervention_required ?? false,
  );

  // Map the 6 persuasion techniques without inventing detections.
  const rawTechniques = asRecord(persuasion?.techniques) ?? asRecord(persuasion?.signals);
  const techniquesArray = Array.isArray(persuasion?.techniques) ? persuasion.techniques : null;

  const persuasionTechniques: PersuasionTechniqueResult[] = ALL_PERSUASION_TECHNIQUES.map(
    (name) => {
      const normalizedKey = name.toLowerCase().replace(/\s+/g, '_');
      let entry: Record<string, unknown> | null = null;

      if (rawTechniques) {
        entry = asRecord(rawTechniques[name]) ?? asRecord(rawTechniques[normalizedKey]);
      } else if (techniquesArray) {
        entry =
          techniquesArray
            .map((item) => asRecord(item))
            .find((item) => {
              const label = asString(item?.name ?? item?.technique)?.toLowerCase() ?? '';
              return label === name.toLowerCase() || label === normalizedKey;
            }) ?? null;
      }

      if (!entry) {
        return {name, status: 'unavailable', triggers: []};
      }

      const rawStatus =
        entry.status ?? (typeof entry.detected === 'boolean' ? String(entry.detected) : undefined);
      const status = normalizeTechniqueStatus(rawStatus);

      return {
        name,
        status,
        explanation: asString(entry.explanation ?? entry.reason) ?? undefined,
        triggers: extractTriggers(entry.triggers ?? entry.trigger_spans),
        note: asString(entry.note) ?? undefined,
      };
    },
  );

  // Claim investigation (current endpoint analyzes one claim_text per request).
  const claims: ClaimItemReport[] = [];
  const claimTextValue =
    asString(claim?.claim_text) ?? extracted.claimText.value.trim() ?? '';
  if (claim && claimTextValue) {
    claims.push({
      claimText: claimTextValue,
      classification: normalizeClassification(
        claim.classification ?? claim.verdict ?? claim.status,
      ),
      explanation: asString(claim.explanation ?? claim.summary) ?? undefined,
      missingInformation: asStringArray(claim.missing_information),
      contradictions: asStringArray(claim.contradictions),
      recommendedActions: asStringArray(claim.recommended_actions),
    });
  }

  // Evidence summary (distinguishes no_evidence_found vs source_unavailable).
  const rawEvidenceList = Array.isArray(claim?.evidence)
    ? claim.evidence
    : Array.isArray(claim?.sources)
      ? claim.sources
      : null;

  const evidenceItems: EvidenceSourceItem[] = (rawEvidenceList ?? [])
    .map((item) => asRecord(item))
    .filter((item): item is Record<string, unknown> => item !== null)
    .map((item) => ({
      title: asString(item.title ?? item.source_title ?? item.name) ?? 'Untitled source',
      authority: asString(item.authority ?? item.publisher) ?? undefined,
      url: asString(item.url ?? item.source_url) ?? undefined,
      pageNumber:
        asString(item.page_number) ?? asNumber(item.page_number ?? item.page) ?? undefined,
      verificationStatus: asString(item.verification_status ?? item.status) ?? undefined,
      excerpt: asString(item.excerpt ?? item.snippet) ?? undefined,
    }));

  const rawEvidenceStatus = asString(claim?.evidence_status)?.toLowerCase() ?? '';
  const evidenceState =
    evidenceItems.length > 0
      ? 'available'
      : rawEvidenceStatus.includes('unavailable') || rawEvidenceList === null
        ? 'source_unavailable'
        : 'no_evidence_found';

  const identityComparison: ProductIdentityComparison | null = identity
    ? {
        matchingFields: asStringArray(identity.matching_fields),
        discrepancies: asStringArray(identity.discrepancies),
        status: asString(identity.status) ?? undefined,
        note: asString(identity.note ?? identity.explanation) ?? undefined,
      }
    : null;

  const herdItems = Array.isArray(herd?.repeated_claims)
    ? herd.repeated_claims
        .map((item) => asRecord(item))
        .filter((item): item is Record<string, unknown> => item !== null)
        .map((item) => ({
          label: asString(item.claim ?? item.label ?? item.text) ?? 'Repeated claim',
          count: asNumber(item.count) ?? undefined,
        }))
    : [];

  return {
    investigationId: record?.investigation_id ?? null,
    createdAt: record?.created_at ?? null,
    sourceType: extracted.sourceType,
    isSample: false,
    extracted,
    identityComparison,
    influenceScore: clampedScore,
    influenceLevel,
    interventionRequired,
    persuasionTechniques,
    claims,
    evidenceState,
    evidenceItems,
    historicalPriceStatus: asString(analysis.historical_price_status) === 'available'
      ? 'available'
      : 'unavailable',
    historicalPriceSummary: asString(analysis.historical_price_summary),
    countdownStatus: asString(analysis.countdown_status) === 'available'
      ? 'available'
      : 'unavailable',
    visualAnchorStatus: asString(analysis.visual_anchor_status) === 'available'
      ? 'available'
      : 'unavailable',
    claimHerd: {
      status: herd ? 'available' : 'unavailable',
      repeatedClaimsCount: asNumber(herd?.repeated_count ?? herd?.duplicate_count),
      batchSize: asNumber(herd?.batch_size ?? herd?.total_records),
      summaryText: asString(herd?.summary) ?? undefined,
      items: herdItems,
    },
    voiceMessage: extractVoiceMessage(voice, language),
    rawRecord: record,
  };
}
