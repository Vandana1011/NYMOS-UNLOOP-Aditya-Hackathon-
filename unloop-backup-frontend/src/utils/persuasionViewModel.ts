import type {
  IntelligenceAnalyzeResponse,
  InvestigationRecord,
  SupportedLanguage,
} from '@/src/types/api.types';
import type {
  HighlightTriggerSpan,
  PersuasionKey,
  PersuasionTechniqueDetail,
  PersuasionTechniqueStatus,
  PriceAnchorEvidenceModel,
  PriceObservationItem,
  PsychologicalBehaviourViewModel,
} from '@/src/types/persuasion';

/**
 * Pure mapper converting confirmed FastAPI `persuasion_analysis` and
 * `voice_response` into the Psychological Behaviour view model.
 *
 * Truthfulness rules:
 * - Never calculates or guesses the influence_score client-side.
 * - Never triggers intervention_required from a frontend score threshold.
 * - Never fabricates accuracy, precision, recall, confidence, or F1 metrics.
 * - Accurately distinguishes ML+rules (Urgency, Scarcity), rule-based
 *   (FOMO, Social Proof, Emotional Appeal), and evidence-based (Fake Discount).
 */

export interface TechniqueDefinition {
  key: PersuasionKey;
  label: string;
  shortDescription: string;
  documentedMethod: string;
  psychologicalContext: string;
}

export const TECHNIQUE_DEFINITIONS: readonly TechniqueDefinition[] = [
  {
    key: 'urgency',
    label: 'Urgency',
    shortDescription: 'Detects language that encourages immediate action.',
    documentedMethod:
      'Trained TF-IDF and Logistic Regression model combined with deterministic rules.',
    psychologicalContext:
      'Time-pressure phrasing may encourage faster decisions by reducing the time a consumer spends comparing alternatives or checking product details.',
  },
  {
    key: 'scarcity',
    label: 'Scarcity',
    shortDescription: 'Detects limited availability messaging.',
    documentedMethod:
      'Trained TF-IDF and Logistic Regression model combined with deterministic rules.',
    psychologicalContext:
      'Limited-stock or limited-slot wording can heighten perceived value and make an option feel less accessible if postponed.',
  },
  {
    key: 'fomo',
    label: 'FOMO',
    shortDescription: 'Detects messaging associated with missing opportunities or exclusion.',
    documentedMethod: 'Rule-based analysis.',
    psychologicalContext:
      'Fear-of-missing-out cues frame delay as a missed benefit, which can draw attention away from actual need or long-term suitability.',
  },
  {
    key: 'social_proof',
    label: 'Social Proof',
    shortDescription: 'Detects popularity, testimonials and customer approval signals.',
    documentedMethod: 'Rule-based analysis.',
    psychologicalContext:
      'Popularity and endorsement cues rely on others’ choices as a shortcut for trust, even when sample size, context, or verification is unclear.',
  },
  {
    key: 'emotional_appeal',
    label: 'Emotional Appeal',
    shortDescription: 'Detects emotional and aspirational marketing language.',
    documentedMethod: 'Rule-based analysis.',
    psychologicalContext:
      'Emotional and aspirational framing links a product to feelings, identity, or desired outcomes rather than measurable product attributes.',
  },
  {
    key: 'fake_discount',
    label: 'Fake Discount',
    shortDescription:
      'Examines whether a claimed reference price is supported by sufficient comparable historical price evidence.',
    documentedMethod: 'Evidence-based verification logic.',
    psychologicalContext:
      'A high reference price can serve as a visual anchor, making an offer appear more generous than it might be without checking comparable past pricing.',
  },
] as const;

export const TECHNIQUE_HIGHLIGHT_STYLE: Record<
  PersuasionKey,
  {bg: string; border: string; text: string; swatch: string}
> = {
  urgency: {
    bg: 'bg-[#681332]/14',
    border: 'border-[#681332]',
    text: 'text-[#4E0E26]',
    swatch: 'bg-[#681332]',
  },
  scarcity: {
    bg: 'bg-[#8C1D40]/14',
    border: 'border-[#8C1D40]',
    text: 'text-[#681332]',
    swatch: 'bg-[#8C1D40]',
  },
  fomo: {
    bg: 'bg-[#B85C7C]/20',
    border: 'border-[#B85C7C]',
    text: 'text-[#4E0E26]',
    swatch: 'bg-[#B85C7C]',
  },
  social_proof: {
    bg: 'bg-[#78656E]/18',
    border: 'border-[#78656E]',
    text: 'text-[#251C21]',
    swatch: 'bg-[#78656E]',
  },
  emotional_appeal: {
    bg: 'bg-[#EED6DF]/65',
    border: 'border-[#B85C7C]',
    text: 'text-[#4E0E26]',
    swatch: 'bg-[#D79EB2]',
  },
  fake_discount: {
    bg: 'bg-[#5C4A52]/16',
    border: 'border-[#5C4A52]',
    text: 'text-[#251C21]',
    swatch: 'bg-[#5C4A52]',
  },
};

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
    .map((entry) => {
      if (typeof entry === 'string') return entry.trim();
      const obj = asRecord(entry);
      return asString(obj?.label ?? obj?.text ?? obj?.description) ?? '';
    })
    .filter(Boolean);
}

function normalizeStatus(
  raw: unknown,
  key: PersuasionKey,
): PersuasionTechniqueStatus {
  const value = asString(raw)?.toLowerCase() ?? '';
  if (value === 'detected' || value === 'true' || value === 'present') return 'detected';
  if (value === 'not_detected' || value === 'false' || value === 'absent') return 'not_detected';
  if (value.includes('review')) return 'needs_review';
  if (value.includes('pending') || value.includes('verification') || value.includes('insufficient')) {
    return 'needs_verification';
  }
  if (key === 'fake_discount' && !value) {
    return 'needs_verification';
  }
  return 'unavailable';
}

function extractTriggers(
  raw: unknown,
  techniqueKey: PersuasionKey,
  techniqueLabel: string,
): HighlightTriggerSpan[] {
  if (!Array.isArray(raw)) return [];
  const results: HighlightTriggerSpan[] = [];
  raw.forEach((entry, idx) => {
    if (typeof entry === 'string' && entry.trim().length > 0) {
      results.push({
        id: `${techniqueKey}-tr-${idx}`,
        techniqueKey,
        techniqueLabel,
        text: entry.trim(),
      });
      return;
    }
    const obj = asRecord(entry);
    const text = asString(obj?.text ?? obj?.phrase ?? obj?.match);
    if (text) {
      results.push({
        id: `${techniqueKey}-tr-${idx}`,
        techniqueKey,
        techniqueLabel,
        text,
        start: asNumber(obj?.start ?? obj?.start_offset) ?? undefined,
        end: asNumber(obj?.end ?? obj?.end_offset) ?? undefined,
      });
    }
  });
  return results;
}

function extractVoiceMessage(
  voice: Record<string, unknown> | null,
  language: SupportedLanguage,
): string | null {
  if (!voice) return null;
  return (
    asString(voice[language]) ??
    asString(voice.message) ??
    asString(voice.script) ??
    asString(voice.text) ??
    asString(voice.en) ??
    null
  );
}

function buildPriceAnchorModel(
  persuasion: Record<string, unknown> | null,
): PriceAnchorEvidenceModel {
  const priceObj = asRecord(persuasion?.price_evidence ?? persuasion?.fake_discount_evidence);
  const rawHistory = Array.isArray(priceObj?.historical_prices) ? priceObj.historical_prices : [];
  const comparableHistoricalPrices: PriceObservationItem[] = rawHistory
    .map((entry) => asRecord(entry))
    .filter((entry): entry is Record<string, unknown> => entry !== null)
    .map((entry) => ({
      date: asString(entry.date ?? entry.observed_at) ?? 'Date unavailable',
      price:
        asString(entry.price) ??
        (typeof entry.price === 'number' ? String(entry.price) : 'Unavailable'),
      source: asString(entry.source) ?? undefined,
    }));

  const rawStatus = asString(priceObj?.verification_status)?.toLowerCase() ?? '';
  let verificationStatus: PriceAnchorEvidenceModel['verificationStatus'] = 'pending_adapter';
  if (rawStatus.includes('verified')) verificationStatus = 'verified';
  else if (rawStatus.includes('insufficient')) verificationStatus = 'insufficient_history';
  else if (rawStatus.includes('unavailable')) verificationStatus = 'unavailable';

  return {
    advertisedOriginalPrice:
      asString(priceObj?.original_price) ??
      (typeof priceObj?.original_price === 'number' ? String(priceObj.original_price) : null),
    offerPrice:
      asString(priceObj?.offer_price) ??
      (typeof priceObj?.offer_price === 'number' ? String(priceObj.offer_price) : null),
    comparableHistoricalPrices,
    strikethroughEvidence: asString(priceObj?.strikethrough_evidence),
    countdownObservation: asString(priceObj?.countdown_observation),
    visualAnchorDiscrepancy: asString(priceObj?.visual_anchor_discrepancy),
    verificationStatus,
  };
}

export function buildEmptyPersuasionViewModel(): PsychologicalBehaviourViewModel {
  return {
    hasActiveInvestigation: false,
    hasAnalysisResult: false,
    isSample: false,
    meta: {
      investigationId: null,
      productName: null,
      sourceType: null,
    },
    advertisementText: null,
    influenceScore: null,
    influenceLevel: null,
    interventionRequired: false,
    evaluationStatus: null,
    evaluationReport: null,
    voiceMessage: null,
    techniques: TECHNIQUE_DEFINITIONS.map((def) => ({
      key: def.key,
      label: def.label,
      shortDescription: def.shortDescription,
      documentedMethod: def.documentedMethod,
      backendMethod: null,
      status: def.key === 'fake_discount' ? 'needs_verification' : 'unavailable',
      explanation: null,
      psychologicalContext: def.psychologicalContext,
      scoreContribution: null,
      triggers: [],
      relevantEvidence: [],
      missingInformation: [],
      pendingNote:
        def.key === 'fake_discount'
          ? 'Historical price evidence is not currently passed by POST /intelligence/analyze. Verification remains pending.'
          : null,
    })),
    allTriggers: [],
    priceAnchor: buildPriceAnchorModel(null),
  };
}

export function mapBackendToPersuasionViewModel(
  record: InvestigationRecord | null,
  analysis: IntelligenceAnalyzeResponse | null,
  language: SupportedLanguage = 'en',
): PsychologicalBehaviourViewModel {
  if (!record && !analysis) {
    return buildEmptyPersuasionViewModel();
  }

  const persuasion = asRecord(analysis?.persuasion_analysis);
  const voice = asRecord(analysis?.voice_response);
  const sourceUrl = asString(record?.product_url);
  const meta = {
    investigationId:
      typeof record?.investigation_id === 'number' && record.investigation_id > 0
        ? record.investigation_id
        : null,
    productName: asString(record?.product_name),
    sourceType:
      asString(record?.source_type) ??
      (sourceUrl ? 'URL' : asString(record?.claim_text) ? 'Text' : null),
  };

  if (!analysis) {
    return {
      ...buildEmptyPersuasionViewModel(),
      hasActiveInvestigation: true,
      hasAnalysisResult: false,
      meta,
      advertisementText: asString(record?.claim_text),
    };
  }

  const rawScore = asNumber(persuasion?.influence_score ?? analysis.influence_score);
  const influenceScore = rawScore !== null ? Math.max(0, Math.min(100, rawScore)) : null;
  const influenceLevel = asString(persuasion?.influence_level ?? analysis.influence_level);
  const interventionRequired = Boolean(
    persuasion?.intervention_required ?? analysis.intervention_required ?? false,
  );
  const evaluationStatus = asString(persuasion?.evaluation_status ?? analysis.evaluation_status);

  const evalObj = asRecord(persuasion?.evaluation_report);
  const evaluationReport = evalObj
    ? {
        label: asString(evalObj.label) ?? 'Preliminary Evaluation Report',
        details: asString(evalObj.summary ?? evalObj.details) ?? '',
      }
    : null;

  const rawTechniquesObj =
    asRecord(persuasion?.techniques) ?? asRecord(persuasion?.signals);
  const rawTechniquesArr = Array.isArray(persuasion?.techniques)
    ? persuasion.techniques
    : null;

  const techniques: PersuasionTechniqueDetail[] = TECHNIQUE_DEFINITIONS.map((def) => {
    let entry: Record<string, unknown> | null = null;
    if (rawTechniquesObj) {
      entry =
        asRecord(rawTechniquesObj[def.key]) ??
        asRecord(rawTechniquesObj[def.label]) ??
        asRecord(rawTechniquesObj[def.label.toLowerCase()]);
    } else if (rawTechniquesArr) {
      entry =
        rawTechniquesArr
          .map((item) => asRecord(item))
          .find((item) => {
            const name = asString(item?.name ?? item?.technique)?.toLowerCase() ?? '';
            return (
              name === def.key ||
              name === def.label.toLowerCase() ||
              name.replace(/\s+/g, '_') === def.key
            );
          }) ?? null;
    }

    const rawStatus =
      entry?.status ??
      (typeof entry?.detected === 'boolean' ? String(entry.detected) : undefined);
    const status = normalizeStatus(rawStatus, def.key);
    const triggers = extractTriggers(
      entry?.triggers ?? entry?.trigger_spans,
      def.key,
      def.label,
    );

    const pendingNote =
      def.key === 'fake_discount' && status !== 'detected' && status !== 'not_detected'
        ? 'Historical price evidence is not currently passed by POST /intelligence/analyze. Verification remains pending until the price-history adapter is integrated.'
        : asString(entry?.pending_note);

    return {
      key: def.key,
      label: def.label,
      shortDescription: def.shortDescription,
      documentedMethod: def.documentedMethod,
      backendMethod: asString(entry?.detection_method ?? entry?.method),
      status,
      explanation: asString(entry?.explanation ?? entry?.reason),
      psychologicalContext: def.psychologicalContext,
      scoreContribution: asNumber(entry?.score_contribution ?? entry?.contribution),
      triggers,
      relevantEvidence: asStringArray(entry?.evidence ?? entry?.relevant_evidence),
      missingInformation: asStringArray(entry?.missing_information),
      pendingNote,
    };
  });

  const allTriggers = techniques.flatMap((tech) =>
    tech.status === 'detected' || tech.status === 'needs_review' || tech.status === 'needs_verification'
      ? tech.triggers
      : [],
  );

  return {
    hasActiveInvestigation: true,
    hasAnalysisResult: true,
    isSample: false,
    meta,
    advertisementText:
      asString(persuasion?.advertisement_text ?? persuasion?.claim_text) ??
      asString(record?.claim_text),
    influenceScore,
    influenceLevel,
    interventionRequired,
    evaluationStatus,
    evaluationReport,
    voiceMessage: extractVoiceMessage(voice, language),
    techniques,
    allTriggers,
    priceAnchor: buildPriceAnchorModel(persuasion),
  };
}
