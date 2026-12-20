export type SupportedLanguage = "en" | "te" | "hi";

export type VoiceLocale = "en-IN" | "te-IN" | "hi-IN";

export type VoiceMessagesByLocale = Partial<Record<VoiceLocale, string>>;
export type VoiceAudioUrlsByLocale = Partial<Record<VoiceLocale, string>>;

/**
 * Vernacular Interrupt Mode payload returned by the backend AI engine.
 * Frontend renders these fields verbatim and NEVER calculates the influence
 * score or invents unsupported claims.
 */
export interface VoiceInterruptPayload {
  voice_message?: string;
  locale?: VoiceLocale;
  intervention_required?: boolean;
  /** Optional map of localized voice messages when backend supplies multiple locales. */
  localized_voice_messages?: VoiceMessagesByLocale;
  /** Optional audio clip URL for the primary locale (MP3/WAV/OGG). */
  audio_url?: string;
  /** Optional map of locale-specific audio clip URLs (ensures te-IN/hi-IN playback in every browser). */
  localized_audio_urls?: VoiceAudioUrlsByLocale;
}

export type EvidenceStatus = "supported" | "needs_verification" | "likely_misleading" | "no_evidence";

export interface SourceCitation {
  title: string;
  url?: string;
  organization: string;
  date?: string;
}

export interface ClaimItem {
  id: string;
  originalClaim: string;
  status: EvidenceStatus;
  explanation?: string;
  supportingEvidence?: string;
  contradictingEvidence?: string;
  source?: SourceCitation;
}

export interface PersuasionTechnique {
  id: "urgency" | "scarcity" | "fomo" | "social_proof" | "emotional_appeal" | "fake_discount";
  detected: boolean;
  triggerWords: string[];
  explanation: string;
  /** Present only when genuinely computed and defined by the backend. */
  confidence?: number;
}

export interface EmotionalCue {
  id: string;
  category:
    | "fear"
    | "insecurity"
    | "aspiration"
    | "happiness"
    | "confidence"
    | "belonging"
    | "guilt"
    | "fomo";
  triggerPhrase: string;
  explanation: string;
  evidence?: string;
}

export interface PricePoint {
  date: string;
  price: number;
}

export interface ReviewSummary {
  totalReviews: number;
  positivePct: number;
  neutralPct: number;
  negativePct: number;
  positiveHighlights: string[];
  commonComplaints: string[];
  sources: SourceCitation[];
}

export interface LicenceInfo {
  authority: string;
  licenceNumber?: string;
  status?: EvidenceStatus;
  note?: string;
}

export type PipelineStageState = "complete" | "partial" | "unavailable" | "failed";

export interface PipelineStatus {
  ocr: PipelineStageState;
  mlPersuasion: PipelineStageState;
  ragEvidence: PipelineStageState;
  llmSummary: PipelineStageState;
}

export interface RequestedInputItem {
  key: string;
  label: string;
  kind: "front_image" | "back_image" | "barcode" | "url" | "price_history";
}

export interface InvestigationResult {
  id: string;
  createdAt: string;
  inputType: "screenshot" | "url" | "text";
  isDemo: boolean;
  /** True when one or more Hybrid ML / LLM / RAG stages degraded or returned partial data. */
  isPartial?: boolean;
  pipelineStatus?: PipelineStatus;
  productName?: string;
  category?: string;
  brand?: string;
  adPreviewUrl?: string;
  frontImageUrl?: string;
  backImageUrl?: string;
  barcode?: string;
  licenceInfo?: LicenceInfo[];
  extractedText?: string;
  context?: string;
  advertisingIntent?: string;
  originalPrice?: number;
  advertisedPrice?: number;
  advertisedDiscountPct?: number;
  influenceScore?: number;
  /** Vernacular Interrupt Mode fields supplied directly by backend (flat contract). */
  voice_message?: string;
  locale?: VoiceLocale;
  intervention_required?: boolean;
  localized_voice_messages?: VoiceMessagesByLocale;
  audio_url?: string;
  localized_audio_urls?: VoiceAudioUrlsByLocale;
  /** Optional nested contract alias pending final API freeze with backend team. */
  voice_interrupt?: VoiceInterruptPayload;
  /** Distinct facts observed directly in the ad vs. independently verified via RAG sources. */
  observedInfo?: string[];
  verifiedInfo?: string[];
  missingEvidence?: string[];
  requestedInputs?: RequestedInputItem[];
  claims: ClaimItem[];
  persuasionTechniques: PersuasionTechnique[];
  emotionalCues: EmotionalCue[];
  priceHistory?: PricePoint[];
  reviewSummary?: ReviewSummary;
}
