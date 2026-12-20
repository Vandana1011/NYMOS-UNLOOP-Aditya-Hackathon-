import type {SupportedLanguage} from '@/src/types/api.types';
import type {PersuasionTechniqueStatus} from '@/src/types/persuasion';

/**
 * Confirmed FastAPI Python Voice Engine types matching `voice_response`
 * returned by POST /intelligence/analyze.
 *
 * Confirmed fields:
 * - language, locale, influence_score, intervention_required, voice_message, source
 * Enhanced `build_voice_response` also supports:
 * - detected_techniques
 * Optional validation fields:
 * - validation_status, validation_reason
 *
 * Never invent audio URLs or voice generation endpoints.
 */

export type VoiceLocaleCode = 'en-IN' | 'te-IN' | 'hi-IN';

export type SpeechPlaybackStatus =
  | 'idle'
  | 'playing'
  | 'paused'
  | 'ended'
  | 'unsupported'
  | 'missing_voice'
  | 'error';

export type VoiceAvailabilityStatus =
  | 'available'
  | 'loading'
  | 'unsupported'
  | 'missing_voice';

export interface BackendVoiceResponse {
  language: SupportedLanguage;
  locale: VoiceLocaleCode | string;
  influence_score: number | null;
  intervention_required: boolean;
  voice_message: string;
  source: string | null;
  detected_techniques: string[];
  validation_status: string | null;
  validation_reason: string | null;
}

export interface EmotionalTechniqueSignal {
  key: string;
  label: string;
  status: PersuasionTechniqueStatus;
  explanation: string | null;
  triggers: string[];
  educationalNote: string;
}

export interface EmotionalAppealViewModel {
  hasActiveInvestigation: boolean;
  hasAnalysisResult: boolean;
  isSample: boolean;
  meta: {
    investigationId: number | null;
    productName: string | null;
    sourceUrl: string | null;
    advertisementText: string | null;
  };
  influenceScore: number | null;
  interventionRequired: boolean;
  voiceResponse: BackendVoiceResponse | null;
  cachedMessagesByLanguage: Partial<Record<SupportedLanguage, BackendVoiceResponse>>;
  emotionalAppealStatus: PersuasionTechniqueStatus;
  emotionalTriggers: string[];
  emotionalExplanation: string | null;
  relevantTechniques: EmotionalTechniqueSignal[];
}
