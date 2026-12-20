import type {
  IntelligenceAnalyzeResponse,
  InvestigationRecord,
  SupportedLanguage,
} from '@/src/types/api.types';
import type {PersuasionTechniqueStatus} from '@/src/types/persuasion';
import type {
  BackendVoiceResponse,
  EmotionalAppealViewModel,
  EmotionalTechniqueSignal,
  VoiceLocaleCode,
} from '@/src/types/voice';

/**
 * Pure Voice Engine helpers and Web Speech API voice selection logic.
 *
 * Truthfulness & Safety Rules:
 * - Maps en -> en-IN, te -> te-IN, hi -> hi-IN.
 * - Never silently falls back to an English voice for Telugu or Hindi messages.
 * - Never independently computes `intervention_required` from `influence_score`.
 * - Never translates backend messages client-side.
 */

export const VOICE_LOCALE_MAP: Record<SupportedLanguage, VoiceLocaleCode> = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN',
};

export const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: 'English',
  te: 'తెలుగు',
  hi: 'हिन्दी',
};

const EDUCATIONAL_NOTES: Record<string, string> = {
  emotional_appeal:
    'Emotional and aspirational framing links a product to feelings or identity rather than measurable specifications.',
  urgency:
    'Time-pressure phrasing can encourage faster choices before checking alternatives or product evidence.',
  scarcity:
    'Limited-availability wording can heighten perceived desirability when postponement feels risky.',
  fomo:
    'Exclusion framing emphasises what might be missed rather than whether the item fits an actual need.',
  social_proof:
    'Popularity and endorsement cues act as mental shortcuts for trust even without verified counts or context.',
  fake_discount:
    'High reference prices act as visual anchors; comparable historical pricing is required to evaluate them.',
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
    .map((item) => {
      if (typeof item === 'string') return item.trim();
      const obj = asRecord(item);
      return asString(obj?.text ?? obj?.phrase ?? obj?.match ?? obj?.name ?? obj?.label) ?? '';
    })
    .filter(Boolean);
}

function normalizeStatus(raw: unknown): PersuasionTechniqueStatus {
  const val = asString(raw)?.toLowerCase() ?? '';
  if (val === 'detected' || val === 'true' || val === 'present') return 'detected';
  if (val === 'not_detected' || val === 'false' || val === 'absent') return 'not_detected';
  if (val.includes('review')) return 'needs_review';
  if (val.includes('pending') || val.includes('verification')) return 'needs_verification';
  return 'unavailable';
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function'
  );
}

export function normalizeLocaleTag(locale: string): string {
  return locale.trim().replace(/_/g, '-');
}

/**
 * Selects an appropriate installed browser voice for the target locale.
 * Normalizes Android/WebView underscore tags (e.g. `te_IN` -> `te-in`) and
 * strictly avoids falling back to an unrelated language voice (never reads
 * Telugu `te-IN` or Hindi `hi-IN` using an English voice).
 */
export function selectMatchingBrowserVoice(
  voices: SpeechSynthesisVoice[],
  targetLocale: string,
): SpeechSynthesisVoice | null {
  if (!voices.length || !targetLocale.trim()) {
    return null;
  }

  const normalizedTarget = normalizeLocaleTag(targetLocale).toLowerCase();
  const baseLang = normalizedTarget.split('-')[0];

  // 1. Exact locale match (e.g., te-in, hi-in, en-in)
  const exactMatches = voices.filter(
    (v) => normalizeLocaleTag(v.lang).toLowerCase() === normalizedTarget,
  );
  if (exactMatches.length > 0) {
    return exactMatches.find((v) => v.default) ?? exactMatches.find((v) => v.localService) ?? exactMatches[0];
  }

  // 2. Same language prefix match ONLY (e.g., te, hi, en-US for en-IN).
  const prefixMatches = voices.filter((v) => {
    const voiceBase = normalizeLocaleTag(v.lang).toLowerCase().split('-')[0];
    return voiceBase === baseLang;
  });

  if (prefixMatches.length > 0) {
    return (
      prefixMatches.find((v) => v.default) ??
      prefixMatches.find((v) => v.localService) ??
      prefixMatches[0]
    );
  }

  // Strictly return null — never silently read te/hi text with an English voice.
  return null;
}

/**
 * Extracts a validated BackendVoiceResponse from a raw `POST /intelligence/analyze` payload.
 * Returns null if no `voice_message` is present, or if the backend explicitly returned a
 * conflicting language code than requested (`strictLanguageMatch: true`).
 */
export function extractVoiceResponseFromAnalysis(
  analysis: IntelligenceAnalyzeResponse | null,
  expectedLanguage: SupportedLanguage,
  options: {strictLanguageMatch?: boolean} = {},
): BackendVoiceResponse | null {
  if (!analysis) return null;

  const persuasion = asRecord(analysis.persuasion_analysis);
  const rawVoice = asRecord(analysis.voice_response);
  if (!rawVoice) return null;

  const messageText =
    asString(rawVoice.voice_message) ??
    asString(rawVoice[expectedLanguage]) ??
    asString(rawVoice.message) ??
    asString(rawVoice.script) ??
    asString(rawVoice.text) ??
    null;

  if (!messageText) return null;

  const explicitLangRaw = asString(rawVoice.language)?.toLowerCase();
  const explicitLang: SupportedLanguage | null =
    explicitLangRaw === 'te' || explicitLangRaw === 'telugu'
      ? 'te'
      : explicitLangRaw === 'hi' || explicitLangRaw === 'hindi'
        ? 'hi'
        : explicitLangRaw === 'en' || explicitLangRaw === 'english'
          ? 'en'
          : null;

  if (options.strictLanguageMatch && explicitLang && explicitLang !== expectedLanguage) {
    return null;
  }

  const resolvedLang = explicitLang ?? expectedLanguage;
  const rawLocale = asString(rawVoice.locale);
  const resolvedLocale = rawLocale
    ? normalizeLocaleTag(rawLocale)
    : VOICE_LOCALE_MAP[resolvedLang];

  const scoreFromPersuasion = asNumber(persuasion?.influence_score ?? analysis.influence_score);
  const scoreFromVoice = asNumber(rawVoice.influence_score);
  const influenceScore =
    scoreFromVoice !== null
      ? Math.max(0, Math.min(100, scoreFromVoice))
      : scoreFromPersuasion !== null
        ? Math.max(0, Math.min(100, scoreFromPersuasion))
        : null;

  const interventionRequired = Boolean(
    rawVoice.intervention_required ??
      persuasion?.intervention_required ??
      analysis.intervention_required ??
      false,
  );

  return {
    language: resolvedLang,
    locale: resolvedLocale,
    influence_score: influenceScore,
    intervention_required: interventionRequired,
    voice_message: messageText,
    source: asString(rawVoice.source),
    detected_techniques: asStringArray(rawVoice.detected_techniques),
    validation_status: asString(rawVoice.validation_status),
    validation_reason: asString(rawVoice.validation_reason),
  };
}

/**
 * Builds the EmotionalAppealViewModel purely from confirmed backend data.
 */
export function mapBackendToVoiceViewModel(
  record: InvestigationRecord | null,
  analysis: IntelligenceAnalyzeResponse | null,
  audioLanguage: SupportedLanguage,
  externalCache?: Partial<Record<SupportedLanguage, BackendVoiceResponse>>,
): EmotionalAppealViewModel {
  if (!record && !analysis) {
    return {
      hasActiveInvestigation: false,
      hasAnalysisResult: false,
      isSample: false,
      meta: {
        investigationId: null,
        productName: null,
        sourceUrl: null,
        advertisementText: null,
      },
      influenceScore: null,
      interventionRequired: false,
      voiceResponse: null,
      cachedMessagesByLanguage: {},
      emotionalAppealStatus: 'unavailable',
      emotionalTriggers: [],
      emotionalExplanation: null,
      relevantTechniques: [],
    };
  }

  const meta = {
    investigationId:
      typeof record?.investigation_id === 'number' && record.investigation_id > 0
        ? record.investigation_id
        : null,
    productName: asString(record?.product_name),
    sourceUrl: asString(record?.product_url),
    advertisementText: asString(record?.claim_text),
  };

  if (!analysis) {
    return {
      hasActiveInvestigation: true,
      hasAnalysisResult: false,
      isSample: false,
      meta,
      influenceScore: null,
      interventionRequired: false,
      voiceResponse: null,
      cachedMessagesByLanguage: {},
      emotionalAppealStatus: 'unavailable',
      emotionalTriggers: [],
      emotionalExplanation: null,
      relevantTechniques: [],
    };
  }

  const persuasion = asRecord(analysis.persuasion_analysis);
  const rawVoice = asRecord(analysis.voice_response);

  const scoreFromPersuasion = asNumber(persuasion?.influence_score ?? analysis.influence_score);
  const scoreFromVoice = asNumber(rawVoice?.influence_score);
  const influenceScore =
    scoreFromVoice !== null
      ? Math.max(0, Math.min(100, scoreFromVoice))
      : scoreFromPersuasion !== null
        ? Math.max(0, Math.min(100, scoreFromPersuasion))
        : null;

  // Strictly use backend-provided intervention_required flag — never compute client-side.
  const interventionRequired = Boolean(
    rawVoice?.intervention_required ??
      persuasion?.intervention_required ??
      analysis.intervention_required ??
      false,
  );

  const cachedMessagesByLanguage: Partial<Record<SupportedLanguage, BackendVoiceResponse>> = {
    ...externalCache,
  };

  const extracted = extractVoiceResponseFromAnalysis(analysis, audioLanguage);
  if (extracted && !cachedMessagesByLanguage[extracted.language]) {
    cachedMessagesByLanguage[extracted.language] = extracted;
  }

  const voiceResponse: BackendVoiceResponse | null =
    cachedMessagesByLanguage[audioLanguage] ?? extracted ?? null;

  // Extract Emotional Appeal & relevant persuasion techniques from persuasion_analysis
  const techniquesObj = asRecord(persuasion?.techniques) ?? asRecord(persuasion?.signals);
  const techniquesArr = Array.isArray(persuasion?.techniques) ? persuasion.techniques : null;

  const findTechniqueEntry = (key: string, label: string): Record<string, unknown> | null => {
    if (techniquesObj) {
      return (
        asRecord(techniquesObj[key]) ??
        asRecord(techniquesObj[label]) ??
        asRecord(techniquesObj[label.toLowerCase()])
      );
    }
    if (techniquesArr) {
      return (
        techniquesArr
          .map((item) => asRecord(item))
          .find((item) => {
            const name = asString(item?.name ?? item?.technique)?.toLowerCase() ?? '';
            return name === key || name === label.toLowerCase() || name.replace(/\s+/g, '_') === key;
          }) ?? null
      );
    }
    return null;
  };

  const catalog: Array<{key: string; label: string}> = [
    {key: 'emotional_appeal', label: 'Emotional Appeal'},
    {key: 'urgency', label: 'Urgency'},
    {key: 'scarcity', label: 'Scarcity'},
    {key: 'fomo', label: 'FOMO'},
    {key: 'social_proof', label: 'Social Proof'},
    {key: 'fake_discount', label: 'Fake Discount'},
  ];

  const emotionalEntry = findTechniqueEntry('emotional_appeal', 'Emotional Appeal');
  const emotionalAppealStatus = normalizeStatus(
    emotionalEntry?.status ??
      (typeof emotionalEntry?.detected === 'boolean'
        ? String(emotionalEntry.detected)
        : undefined),
  );
  const emotionalTriggers = asStringArray(
    emotionalEntry?.triggers ?? emotionalEntry?.trigger_spans,
  );
  const emotionalExplanation = asString(emotionalEntry?.explanation ?? emotionalEntry?.reason);

  const relevantTechniques: EmotionalTechniqueSignal[] = [];
  for (const item of catalog) {
    const entry = findTechniqueEntry(item.key, item.label);
    if (!entry) continue;
    const status = normalizeStatus(
      entry.status ?? (typeof entry.detected === 'boolean' ? String(entry.detected) : undefined),
    );
    if (status === 'detected' || status === 'needs_review' || item.key === 'emotional_appeal') {
      relevantTechniques.push({
        key: item.key,
        label: item.label,
        status,
        explanation: asString(entry.explanation ?? entry.reason),
        triggers: asStringArray(entry.triggers ?? entry.trigger_spans),
        educationalNote: EDUCATIONAL_NOTES[item.key] ?? '',
      });
    }
  }

  return {
    hasActiveInvestigation: true,
    hasAnalysisResult: true,
    isSample: false,
    meta,
    influenceScore,
    interventionRequired,
    voiceResponse,
    cachedMessagesByLanguage,
    emotionalAppealStatus,
    emotionalTriggers,
    emotionalExplanation,
    relevantTechniques,
  };
}
