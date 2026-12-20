import {RefreshCw} from 'lucide-react';
import {useLanguage} from '@/src/context/LanguageContext';
import type {SupportedLanguage} from '@/src/types/api.types';
import type {BackendVoiceResponse} from '@/src/types/voice';
import {VOICE_LOCALE_MAP} from '@/src/utils/voiceEngine';

interface VoiceTranscriptProps {
  englishTranscript: BackendVoiceResponse | null;
  audioLanguage: SupportedLanguage;
  audioMessage: BackendVoiceResponse | null;
  isLoadingAudio?: boolean;
  audioFetchError?: string | null;
  voiceUnavailable?: boolean;
  canLoadAudio?: boolean;
  onRetryAudio?: () => void;
}

/**
 * Keeps the primary visible transcript in English at all times,
 * independently from the selected spoken audio language.
 *
 * When a non-English audio language (`te` / `hi`) is selected and the
 * corresponding browser voice is unavailable (so playback cannot run),
 * the native-language backend `voice_message` is retained and clearly
 * labelled beneath the English transcript.
 */
export function VoiceTranscript({
  englishTranscript,
  audioLanguage,
  audioMessage,
  isLoadingAudio = false,
  audioFetchError = null,
  voiceUnavailable = false,
  canLoadAudio = false,
  onRetryAudio,
}: VoiceTranscriptProps) {
  const {t} = useLanguage();
  const isNonEnglishAudio = audioLanguage !== 'en';
  const showNativeTextFallback = Boolean(isNonEnglishAudio && audioMessage && voiceUnavailable);
  const metadataSource = audioMessage ?? englishTranscript;

  return (
    <div className="rounded-lg border border-[#E5D5DA]/90 bg-[#F8F4EE]/80 p-5 space-y-4">
      {/* Primary visible transcript — always kept in English */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-body text-[12.5px] font-semibold text-[#78656E]">
            {t.emotionalAppeal.transcriptHeading}
          </h3>
          <span className="font-mono text-[11.5px] text-[#78656E]">
            Audio: {VOICE_LOCALE_MAP[audioLanguage]}
            {metadataSource?.source ? ` · ${metadataSource.source}` : ''}
          </span>
        </div>

        {englishTranscript ? (
          <p className="font-editorial text-[1.25rem] sm:text-[1.35rem] leading-[1.55] text-[#251C21]">
            “{englishTranscript.voice_message}”
          </p>
        ) : (
          <p className="font-body text-[13.5px] text-[#78656E] italic">
            {t.emotionalAppeal.englishTranscriptUnavailable}
          </p>
        )}
      </div>

      {/* Loading state while fetching non-cached audio language from POST /intelligence/analyze */}
      {isLoadingAudio && (
        <p
          role="status"
          className="border-t border-[#E5D5DA]/80 pt-3 font-body text-[13px] text-[#681332]"
        >
          {t.emotionalAppeal.audioLoading}
        </p>
      )}

      {/* Honest error or missing-cache refresh notice for the selected audio language */}
      {!isLoadingAudio && audioFetchError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5D5DA]/80 pt-3"
        >
          <p className="font-body text-[13px] text-[#8C1D40]">{audioFetchError}</p>
          {canLoadAudio && onRetryAudio && (
            <button
              type="button"
              onClick={onRetryAudio}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md border border-[#8C1D40]/35 bg-[#FFFCF9] px-3 font-body text-[12.5px] font-medium text-[#8C1D40] hover:bg-[#EED6DF]/35"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.common.retry}</span>
            </button>
          )}
        </div>
      )}

      {!isLoadingAudio && !audioFetchError && !audioMessage && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5D5DA]/80 pt-3">
          <p className="font-body text-[13px] leading-relaxed text-[#5C4A52] italic">
            {t.emotionalAppeal.languageRefreshRequired}
          </p>
          {canLoadAudio && onRetryAudio && (
            <button
              type="button"
              onClick={onRetryAudio}
              className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#681332]/35 bg-[#FFFCF9] px-3 font-body text-[12.5px] font-medium text-[#681332] hover:bg-[#EED6DF]/35"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.emotionalAppeal.loadAudioCta}</span>
            </button>
          )}
        </div>
      )}

      {/* Retain native-language audio text clearly when browser voice for te-IN/hi-IN is unavailable */}
      {showNativeTextFallback && audioMessage && (
        <div
          lang={audioLanguage}
          data-testid="native-audio-transcript"
          className="border-t border-[#E5D5DA]/80 pt-3 space-y-1.5"
        >
          <p className="font-body text-[12px] font-semibold text-[#78656E]">
            {t.emotionalAppeal.nativeTranscriptLabel} ({audioMessage.locale})
          </p>
          <p className="font-body text-[14px] leading-relaxed text-[#251C21]">
            {audioMessage.voice_message}
          </p>
        </div>
      )}

      {metadataSource &&
        (metadataSource.detected_techniques.length > 0 || metadataSource.validation_status) && (
          <dl className="flex flex-wrap gap-x-6 gap-y-2 border-t border-[#E5D5DA]/80 pt-3 font-body text-[12.5px]">
            {metadataSource.detected_techniques.length > 0 && (
              <div>
                <dt className="text-[#78656E]">Detected techniques</dt>
                <dd className="mt-0.5 font-medium text-[#681332]">
                  {metadataSource.detected_techniques.join(', ')}
                </dd>
              </div>
            )}
            {metadataSource.validation_status && (
              <div>
                <dt className="text-[#78656E]">Validation</dt>
                <dd className="mt-0.5 text-[#5C4A52]">
                  {metadataSource.validation_status}
                  {metadataSource.validation_reason ? ` — ${metadataSource.validation_reason}` : ''}
                </dd>
              </div>
            )}
          </dl>
        )}
    </div>
  );
}
