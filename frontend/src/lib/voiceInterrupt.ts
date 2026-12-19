import type {
  InvestigationResult,
  SupportedLanguage,
  VoiceAudioUrlsByLocale,
  VoiceLocale,
  VoiceMessagesByLocale,
} from "@/types/investigation";

export const LANGUAGE_TO_LOCALE: Record<SupportedLanguage, VoiceLocale> = {
  en: "en-IN",
  te: "te-IN",
  hi: "hi-IN",
};

export const LOCALE_TO_LANGUAGE: Record<VoiceLocale, SupportedLanguage> = {
  "en-IN": "en",
  "te-IN": "te",
  "hi-IN": "hi",
};

export const SUPPORTED_VOICE_LOCALES: {
  locale: VoiceLocale;
  lang: SupportedLanguage;
  nativeLabel: string;
  englishLabel: string;
}[] = [
  { locale: "en-IN", lang: "en", nativeLabel: "English", englishLabel: "English (India)" },
  { locale: "te-IN", lang: "te", nativeLabel: "తెలుగు", englishLabel: "Telugu (India)" },
  { locale: "hi-IN", lang: "hi", nativeLabel: "हिन्दी", englishLabel: "Hindi (India)" },
];

export interface ResolvedVoiceInterrupt {
  /** Primary spoken message provided directly by the backend. */
  message: string;
  /** Locale matching the returned `message` (may differ from selected if backend only supplied one locale). */
  messageLocale: VoiceLocale;
  /** Exact locale originally returned by the backend response, if present. */
  backendLocale?: VoiceLocale;
  /** Whether the backend explicitly requested a pause intervention modal. */
  interventionRequired: boolean;
  /** True when the requested locale had to fall back to the backend's single primary locale. */
  localeFallbackApplied: boolean;
  /** Optional localized map straight from the backend response. */
  localizedMessages?: VoiceMessagesByLocale;
  /** Optional primary audio URL matching `backendLocale`. */
  audioUrl?: string;
  /** Optional locale-specific audio URLs (preferred over browser TTS when available). */
  localizedAudioUrls?: VoiceAudioUrlsByLocale;
}

/**
 * Normalizes any valid backend locale string (e.g. "te", "te_IN", "te-IN")
 * into UNLOOP's canonical BCP-47 voice locale ("en-IN" | "te-IN" | "hi-IN").
 */
export function normalizeVoiceLocale(raw?: string | null): VoiceLocale | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim().replace("_", "-").toLowerCase();
  if (cleaned === "en-in" || cleaned === "en" || cleaned.startsWith("en-")) return "en-IN";
  if (cleaned === "te-in" || cleaned === "te" || cleaned.startsWith("te-")) return "te-IN";
  if (cleaned === "hi-in" || cleaned === "hi" || cleaned.startsWith("hi-")) return "hi-IN";
  return undefined;
}

/**
 * Reads Vernacular Interrupt Mode fields strictly from the backend response.
 * Supports both flat fields (`voice_message`, `locale`, `intervention_required`)
 * and an optional nested `voice_interrupt` object until API freeze.
 *
 * IMPORTANT: Never computes `intervention_required` from `influenceScore` and
 * never fabricates unsupported claims.
 */
export function resolveVoiceInterrupt(
  result: InvestigationResult | null | undefined,
  preferredLanguage: SupportedLanguage
): ResolvedVoiceInterrupt {
  const preferredLocale = LANGUAGE_TO_LOCALE[preferredLanguage];
  if (!result) {
    return {
      message: "",
      messageLocale: preferredLocale,
      backendLocale: undefined,
      interventionRequired: false,
      localeFallbackApplied: false,
    };
  }

  const nested = result.voice_interrupt;
  const backendLocale = normalizeVoiceLocale(result.locale ?? nested?.locale);
  const localizedMessages = result.localized_voice_messages ?? nested?.localized_voice_messages;
  const audioUrl = result.audio_url ?? nested?.audio_url;
  const localizedAudioUrls = result.localized_audio_urls ?? nested?.localized_audio_urls;
  const primaryMessage = (result.voice_message ?? nested?.voice_message ?? "").trim();
  const interventionRequired = Boolean(
    result.intervention_required ?? nested?.intervention_required ?? false
  );

  // 1) Exact match in backend's localized messages map
  const exactLocalized = localizedMessages?.[preferredLocale]?.trim();
  if (exactLocalized) {
    return {
      message: exactLocalized,
      messageLocale: preferredLocale,
      backendLocale,
      interventionRequired,
      localeFallbackApplied: false,
      localizedMessages,
      audioUrl: localizedAudioUrls?.[preferredLocale] ?? (backendLocale === preferredLocale ? audioUrl : undefined),
      localizedAudioUrls,
    };
  }

  // 2) Exact match on backend's primary `voice_message` + `locale`
  if (primaryMessage && backendLocale === preferredLocale) {
    return {
      message: primaryMessage,
      messageLocale: backendLocale,
      backendLocale,
      interventionRequired,
      localeFallbackApplied: false,
      localizedMessages,
      audioUrl: localizedAudioUrls?.[preferredLocale] ?? audioUrl,
      localizedAudioUrls,
    };
  }

  // 3) Backend only supplied a single primary `voice_message` in another locale
  if (primaryMessage) {
    const shownLocale = backendLocale ?? preferredLocale;
    return {
      message: primaryMessage,
      messageLocale: shownLocale,
      backendLocale,
      interventionRequired,
      localeFallbackApplied: Boolean(backendLocale && backendLocale !== preferredLocale),
      localizedMessages,
      audioUrl: localizedAudioUrls?.[shownLocale] ?? audioUrl,
      localizedAudioUrls,
    };
  }

  // 4) No `voice_message` returned by backend (never invent claims)
  return {
    message: "",
    messageLocale: preferredLocale,
    backendLocale,
    interventionRequired,
    localeFallbackApplied: false,
    localizedMessages,
    audioUrl: localizedAudioUrls?.[preferredLocale],
    localizedAudioUrls,
  };
}

const LOCALE_NAME_HINTS: Record<VoiceLocale, string[]> = {
  "en-IN": ["english (india)", "heera", "ravi", "neerja", "prabhat"],
  "te-IN": ["telugu", "తెలుగు", "shruti", "mohan"],
  "hi-IN": ["hindi", "हिन्दी", "हिंदी", "swara", "madhur", "kalpana", "hemant"],
};

function voiceQualityScore(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  if (name.includes("online") || name.includes("natural") || name.includes("neural")) return 3;
  if (name.includes("google")) return 2;
  return 1;
}

/**
 * Picks the best matching browser SpeechSynthesisVoice for a BCP-47 locale.
 * Exact locale match (e.g. `te-IN`) is prioritized before base language (`te`)
 * and localized name hints (e.g. "Telugu", "తెలుగు", "Shruti", "Mohan").
 * Prefers natural/neural/Google voices when multiple candidates exist.
 */
export function findMatchingSpeechVoice(
  voices: SpeechSynthesisVoice[],
  locale: VoiceLocale
): SpeechSynthesisVoice | undefined {
  if (!voices.length) return undefined;
  const normalizedTarget = locale.toLowerCase();
  const baseLang = normalizedTarget.split("-")[0];
  const nameHints = LOCALE_NAME_HINTS[locale];

  const sortBest = (list: SpeechSynthesisVoice[]) =>
    [...list].sort((a, b) => voiceQualityScore(b) - voiceQualityScore(a))[0];

  const exactMatches = voices.filter(
    (v) => v.lang.replace("_", "-").toLowerCase() === normalizedTarget
  );
  if (exactMatches.length) return sortBest(exactMatches);

  const regionalMatches = voices.filter((v) =>
    v.lang.replace("_", "-").toLowerCase().startsWith(`${baseLang}-`)
  );
  if (regionalMatches.length) return sortBest(regionalMatches);

  const baseMatches = voices.filter(
    (v) => v.lang.replace("_", "-").toLowerCase() === baseLang
  );
  if (baseMatches.length) return sortBest(baseMatches);

  const nameMatches = voices.filter((v) => {
    const n = v.name.toLowerCase();
    return nameHints.some((hint) => n.includes(hint));
  });
  if (nameMatches.length) return sortBest(nameMatches);

  return undefined;
}
