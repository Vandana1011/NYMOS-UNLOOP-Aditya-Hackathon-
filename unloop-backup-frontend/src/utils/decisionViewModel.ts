import type {
  DecisionRecord,
  DiaryEntryRecord,
  IntelligenceAnalyzeResponse,
  InvestigationRecord,
} from '@/src/types/api.types';
import type {
  DecisionAwarenessModel,
  DecisionHistoryItem,
  DecisionSummaryModel,
  DecisionTechniqueItem,
  RepeatedExposureEvidence,
} from '@/src/types/decision';
import type {PersuasionTechniqueStatus} from '@/src/types/persuasion';

/**
 * Pure defensive view-model mappers for the Decision Centre page.
 *
 * Truthfulness rules:
 * - Never invent missing product details, prices, scores, or statuses.
 * - Never recalculate influence_score or intervention_required client-side.
 * - Distinguish detected techniques from pending verification items.
 * - Only count repeated product exposure from exact matching GET /diary/ records.
 * - Never fabricate product names in decision history.
 */

const TECHNIQUE_LABELS: Record<string, string> = {
  urgency: 'Urgency',
  scarcity: 'Scarcity',
  fomo: 'FOMO',
  social_proof: 'Social Proof',
  emotional_appeal: 'Emotional Appeal',
  fake_discount: 'Fake Discount',
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

function asDisplayPrice(value: unknown): string | null {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
    return String(value);
  }
  return asString(value);
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      if (typeof entry === 'string') return entry.trim();
      const obj = asRecord(entry);
      return asString(obj?.text ?? obj?.phrase ?? obj?.match ?? obj?.name ?? obj?.label) ?? '';
    })
    .filter(Boolean);
}

function formatTechniqueLabel(rawKey: string): string {
  const normalized = rawKey.trim().toLowerCase().replace(/\s+/g, '_');
  if (TECHNIQUE_LABELS[normalized]) return TECHNIQUE_LABELS[normalized];
  return normalized
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function normalizeStatus(raw: unknown, key: string): PersuasionTechniqueStatus {
  const value = asString(raw)?.toLowerCase() ?? '';
  if (value === 'detected' || value === 'true' || value === 'present') return 'detected';
  if (value === 'not_detected' || value === 'false' || value === 'absent') return 'not_detected';
  if (value.includes('pending') || value.includes('verification') || value.includes('insufficient')) {
    return 'needs_verification';
  }
  if (value.includes('review')) return 'needs_review';
  if (key === 'fake_discount' && !value) return 'needs_verification';
  return 'unavailable';
}

function extractImageUrl(record: InvestigationRecord | null): string | null {
  if (!record) return null;
  const candidate =
    asString(record.product_image_url) ??
    asString(record.image_url) ??
    asString(record.thumbnail_url);
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return candidate;
    }
    return null;
  } catch {
    return null;
  }
}

export function mapActiveInvestigationSummary(
  record: InvestigationRecord | null,
  analysis: IntelligenceAnalyzeResponse | null,
): DecisionSummaryModel {
  if (!record && !analysis) {
    return {
      hasActiveInvestigation: false,
      investigationId: null,
      productName: null,
      productImageUrl: null,
      productUrl: null,
      advertisedPrice: null,
      originalPrice: null,
      offerDetails: null,
      claimVerificationStatus: null,
      isSample: false,
    };
  }

  const persuasion = asRecord(analysis?.persuasion_analysis);
  const priceEvidence = asRecord(persuasion?.price_evidence ?? persuasion?.fake_discount_evidence);
  const claimAnalysis = asRecord(analysis?.claim_analysis);

  const advertisedPrice =
    asDisplayPrice(record?.advertised_price ?? record?.offer_price ?? record?.price) ??
    asDisplayPrice(priceEvidence?.offer_price ?? priceEvidence?.advertised_price);

  const originalPrice =
    asDisplayPrice(record?.original_price ?? record?.mrp) ??
    asDisplayPrice(priceEvidence?.original_price ?? priceEvidence?.mrp);

  const offerDetails =
    asString(record?.offer_details ?? record?.discount_details) ??
    asString(priceEvidence?.offer_details ?? priceEvidence?.strikethrough_evidence);

  const claimVerificationStatus =
    asString(claimAnalysis?.overall_status ?? claimAnalysis?.verification_status ?? claimAnalysis?.status) ??
    asString(record?.status);

  return {
    hasActiveInvestigation: true,
    investigationId:
      typeof record?.investigation_id === 'number' &&
      Number.isInteger(record.investigation_id) &&
      record.investigation_id > 0
        ? record.investigation_id
        : null,
    productName: asString(record?.product_name),
    productImageUrl: extractImageUrl(record),
    productUrl: asString(record?.product_url),
    advertisedPrice,
    originalPrice,
    offerDetails,
    claimVerificationStatus,
    isSample: false,
  };
}

function normalizeTechniqueItem(
  rawKey: string,
  entry: Record<string, unknown>,
  pendingSet: ReadonlySet<string>,
): DecisionTechniqueItem {
  const key = rawKey.trim().toLowerCase().replace(/\s+/g, '_');
  const label = asString(entry.label ?? entry.display_name) ?? formatTechniqueLabel(key);
  const rawStatus =
    entry.status ?? (typeof entry.detected === 'boolean' ? String(entry.detected) : undefined);
  const status = normalizeStatus(rawStatus, key);

  const triggerEvidence = asStringArray(
    entry.trigger_evidence ?? entry.triggers ?? entry.trigger_spans,
  );

  const rawProbability = asNumber(entry.ml_probability);
  const mlProbability =
    rawProbability !== null && rawProbability >= 0 && rawProbability <= 1
      ? rawProbability
      : null;

  const isPendingVerification =
    status === 'needs_verification' || pendingSet.has(key) || pendingSet.has(label.toLowerCase());

  return {
    key,
    label,
    status,
    reason: asString(entry.reason ?? entry.explanation),
    triggerEvidence,
    mlPrediction: asString(entry.ml_prediction),
    mlProbability,
    isPendingVerification,
  };
}

export function mapDecisionAwareness(
  analysis: IntelligenceAnalyzeResponse | null,
): DecisionAwarenessModel {
  if (!analysis) {
    return {
      hasAnalysisResult: false,
      influenceScore: null,
      influenceLevel: null,
      interventionRequired: false,
      evaluationStatus: null,
      disclaimer: null,
      loadedMlModels: [],
      detectedTechniques: [],
      pendingVerification: [],
      allTechniques: [],
    };
  }

  const persuasion = asRecord(analysis.persuasion_analysis);
  const rawScore = asNumber(persuasion?.influence_score ?? analysis.influence_score);
  // Display backend score verbatim (clamped only to sane display range 0..100 when numeric)
  const influenceScore = rawScore !== null ? Math.max(0, Math.min(100, rawScore)) : null;
  const influenceLevel = asString(persuasion?.influence_level ?? analysis.influence_level);
  // Strictly obey backend intervention_required flag — never compute client-side
  const interventionRequired = Boolean(
    persuasion?.intervention_required ?? analysis.intervention_required ?? false,
  );
  const evaluationStatus = asString(persuasion?.evaluation_status ?? analysis.evaluation_status);
  const disclaimer = asString(persuasion?.disclaimer);
  const loadedMlModels = asStringArray(persuasion?.loaded_ml_models);

  const detectedNameList = asStringArray(persuasion?.detected_techniques).map((s) =>
    s.toLowerCase().replace(/\s+/g, '_'),
  );
  const pendingNameList = asStringArray(persuasion?.pending_verification).map((s) =>
    s.toLowerCase().replace(/\s+/g, '_'),
  );
  const pendingSet = new Set<string>(pendingNameList);

  const allTechniques: DecisionTechniqueItem[] = [];
  const seenKeys = new Set<string>();

  const rawTechniquesObj = asRecord(persuasion?.techniques);
  const rawTechniquesArr = Array.isArray(persuasion?.techniques)
    ? persuasion.techniques
    : null;

  if (rawTechniquesObj) {
    for (const [rawKey, value] of Object.entries(rawTechniquesObj)) {
      const entry = asRecord(value);
      if (!entry) continue;
      const item = normalizeTechniqueItem(rawKey, entry, pendingSet);
      allTechniques.push(item);
      seenKeys.add(item.key);
    }
  } else if (rawTechniquesArr) {
    for (const value of rawTechniquesArr) {
      const entry = asRecord(value);
      if (!entry) continue;
      const rawKey = asString(entry.key ?? entry.name ?? entry.technique);
      if (!rawKey) continue;
      const item = normalizeTechniqueItem(rawKey, entry, pendingSet);
      allTechniques.push(item);
      seenKeys.add(item.key);
    }
  }

  // Include any backend-listed detected_techniques or pending_verification items not present in techniques map
  for (const name of detectedNameList) {
    if (!seenKeys.has(name)) {
      seenKeys.add(name);
      allTechniques.push({
        key: name,
        label: formatTechniqueLabel(name),
        status: 'detected',
        reason: null,
        triggerEvidence: [],
        mlPrediction: null,
        mlProbability: null,
        isPendingVerification: pendingSet.has(name),
      });
    }
  }

  for (const name of pendingNameList) {
    if (!seenKeys.has(name)) {
      seenKeys.add(name);
      allTechniques.push({
        key: name,
        label: formatTechniqueLabel(name),
        status: 'needs_verification',
        reason: null,
        triggerEvidence: [],
        mlPrediction: null,
        mlProbability: null,
        isPendingVerification: true,
      });
    }
  }

  const detectedTechniques = allTechniques.filter(
    (item) =>
      (item.status === 'detected' || detectedNameList.includes(item.key)) &&
      !item.isPendingVerification,
  );
  const pendingVerification = allTechniques.filter((item) => item.isPendingVerification);

  return {
    hasAnalysisResult: true,
    influenceScore,
    influenceLevel,
    interventionRequired,
    evaluationStatus,
    disclaimer,
    loadedMlModels,
    detectedTechniques,
    pendingVerification,
    allTechniques,
  };
}

function normalizeUrlForComparison(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '').toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Conservatively identifies repeated product exposures from actual GET /diary/ entries.
 * Only matches by exact normalized HTTP(S) URL or explicit product-name match (>= 4 chars).
 * Otherwise reports "Repeated product exposure data unavailable".
 */
export function matchRepeatedProductExposure(
  productName: string | null,
  productUrl: string | null,
  diaryEntries: DiaryEntryRecord[],
): RepeatedExposureEvidence {
  if (!Array.isArray(diaryEntries) || diaryEntries.length === 0) {
    return {
      status: 'unavailable',
      matchCount: 0,
      exposureTypes: [],
      note: 'Repeated product exposure data unavailable',
    };
  }

  const targetUrl = normalizeUrlForComparison(productUrl);
  const targetName =
    productName && productName.trim().length >= 4 ? productName.trim().toLowerCase() : null;

  if (!targetUrl && !targetName) {
    return {
      status: 'unavailable',
      matchCount: 0,
      exposureTypes: [],
      note: 'Repeated product exposure data unavailable',
    };
  }

  const matches = diaryEntries.filter((entry) => {
    const entryUrl = normalizeUrlForComparison(entry.source_url);
    if (targetUrl && entryUrl && targetUrl === entryUrl) {
      return true;
    }
    if (targetName) {
      const desc = asString(entry.description)?.toLowerCase() ?? '';
      const expType = asString(entry.exposure_type)?.toLowerCase() ?? '';
      if (desc.includes(targetName) || expType.includes(targetName)) {
        return true;
      }
    }
    return false;
  });

  if (matches.length === 0) {
    return {
      status: 'unavailable',
      matchCount: 0,
      exposureTypes: [],
      note: 'Repeated product exposure data unavailable',
    };
  }

  const exposureTypes = Array.from(
    new Set(matches.map((m) => asString(m.exposure_type)).filter((x): x is string => x !== null)),
  );

  return {
    status: 'available',
    matchCount: matches.length,
    exposureTypes,
    note:
      matches.length === 1
        ? '1 matching exposure entry found in your Exposure Diary.'
        : `${matches.length} matching exposure entries found in your Exposure Diary.`,
  };
}

/**
 * Resolves decision history items against real investigation records.
 * Uses `decided_at` when provided, falling back to `created_at`.
 * Never invents product names when the referenced investigation is missing.
 */
export function resolveDecisionHistory(
  decisions: DecisionRecord[],
  investigations: InvestigationRecord[],
  activeInvestigation: InvestigationRecord | null,
): DecisionHistoryItem[] {
  const byId = new Map<number, InvestigationRecord>();
  for (const inv of investigations) {
    if (typeof inv.investigation_id === 'number' && inv.investigation_id > 0) {
      byId.set(inv.investigation_id, inv);
    }
  }
  if (
    activeInvestigation &&
    typeof activeInvestigation.investigation_id === 'number' &&
    activeInvestigation.investigation_id > 0 &&
    !byId.has(activeInvestigation.investigation_id)
  ) {
    byId.set(activeInvestigation.investigation_id, activeInvestigation);
  }

  const items: DecisionHistoryItem[] = decisions.map((record, index) => {
    const matched = byId.get(record.investigation_id);
    const decisionId =
      typeof record.decision_id === 'number' && Number.isInteger(record.decision_id)
        ? record.decision_id
        : null;
    const timestamp = asString(record.decided_at) ?? asString(record.created_at) ?? null;

    return {
      id: decisionId !== null ? `decision-${decisionId}` : `decision-idx-${index}-${record.investigation_id}`,
      decisionId,
      investigationId: record.investigation_id,
      productName: asString(matched?.product_name),
      decision: record.decision,
      reflection: asString(record.reflection),
      timestamp,
    };
  });

  // Sort newest first when timestamps are present and valid.
  return items.sort((a, b) => {
    const ta = a.timestamp ? Date.parse(a.timestamp) : NaN;
    const tb = b.timestamp ? Date.parse(b.timestamp) : NaN;
    if (Number.isFinite(ta) && Number.isFinite(tb)) return tb - ta;
    if (Number.isFinite(tb)) return 1;
    if (Number.isFinite(ta)) return -1;
    return (b.decisionId ?? 0) - (a.decisionId ?? 0);
  });
}

export function formatDecisionTimestamp(raw: string | null): string {
  if (!raw) return 'Date unavailable';
  const parsed = Date.parse(raw);
  if (!Number.isFinite(parsed)) return raw;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(parsed));
}
