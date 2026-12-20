import {Volume2, VolumeX} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {VoiceLanguageSelector} from '@/src/components/voice/VoiceLanguageSelector';
import {VoicePlaybackControls} from '@/src/components/voice/VoicePlaybackControls';
import {VoiceTranscript} from '@/src/components/voice/VoiceTranscript';
import {useLanguage} from '@/src/context/LanguageContext';
import type {SupportedLanguage} from '@/src/types/api.types';
import type {
  BackendVoiceResponse,
  SpeechPlaybackStatus,
  VoiceAvailabilityStatus,
} from '@/src/types/voice';
import {
  isSpeechSynthesisSupported,
  normalizeLocaleTag,
  selectMatchingBrowserVoice,
  VOICE_LOCALE_MAP,
} from '@/src/utils/voiceEngine';

interface VoiceCompanionProps {
  cachedMessagesByLanguage: Partial<Record<SupportedLanguage, BackendVoiceResponse>>;
  /**
   * Spoken audio language (`en` | `te` | `hi`), completely independent from
   * `LanguageContext` (which controls UI labels only).
   */
  audioLanguage?: SupportedLanguage;
  onSelectAudioLanguage?: (lang: SupportedLanguage) => void;
  /**
   * Optional async loader that refreshes a missing audio language using
   * the existing POST /intelligence/analyze endpoint (no duplicate investigation).
   */
  onRequestAudioLanguage?: (lang: SupportedLanguage) => Promise<BackendVoiceResponse | null>;
  canRequestAudioLanguage?: boolean;
  isLoadingAudio?: boolean;
  audioFetchError?: string | null;
  fallbackMessage?: BackendVoiceResponse | null;
  compact?: boolean;
  onStopSignal?: number;
}

const WAVE_BARS = [0.45, 0.85, 0.6, 1, 0.55, 0.9, 0.5, 0.75, 0.4];

/**
 * Vernacular Voice Companion using the browser Web Speech API.
 *
 * Strict guarantees:
 * - Audio language is completely decoupled from UI language (`LanguageContext`).
 *   Selecting Telugu or Hindi NEVER changes headings, navigation, buttons,
 *   or the visible English transcript.
 * - Uses the exact native-language backend `voice_message` for speech synthesis.
 * - Cancels previous speech immediately on audio language switch and unmount.
 * - Never reads Telugu (`te-IN`) or Hindi (`hi-IN`) using an English voice.
 * - Handles unsupported browsers, async `voiceschanged`, missing voices, and errors.
 */
export function VoiceCompanion({
  cachedMessagesByLanguage,
  audioLanguage: controlledAudioLanguage,
  onSelectAudioLanguage,
  onRequestAudioLanguage,
  canRequestAudioLanguage = false,
  isLoadingAudio = false,
  audioFetchError = null,
  fallbackMessage = null,
  compact = false,
  onStopSignal = 0,
}: VoiceCompanionProps) {
  const {t} = useLanguage();

  const [internalAudioLanguage, setInternalAudioLanguage] = useState<SupportedLanguage>('en');
  const activeAudioLanguage = controlledAudioLanguage ?? internalAudioLanguage;

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [playbackStatus, setPlaybackStatus] = useState<SpeechPlaybackStatus>('idle');
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const supported = useMemo(() => isSpeechSynthesisSupported(), []);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Spoken message strictly follows the selected audio language.
  const activeAudioMessage: BackendVoiceResponse | null =
    cachedMessagesByLanguage[activeAudioLanguage] ?? null;

  // Visible primary transcript ALWAYS stays in English (cached separately).
  const englishTranscript: BackendVoiceResponse | null =
    cachedMessagesByLanguage.en ??
    (fallbackMessage?.language === 'en' ? fallbackMessage : null);

  const targetLocale = normalizeLocaleTag(
    activeAudioMessage?.locale ?? VOICE_LOCALE_MAP[activeAudioLanguage],
  );

  const matchingVoice = useMemo(() => {
    if (!supported) return null;
    return selectMatchingBrowserVoice(voices, targetLocale);
  }, [supported, targetLocale, voices]);

  const availability: VoiceAvailabilityStatus = useMemo(() => {
    if (!supported) return 'unsupported';
    if (!voicesLoaded) return 'loading';
    if (!matchingVoice) return 'missing_voice';
    return 'available';
  }, [matchingVoice, supported, voicesLoaded]);

  const voiceUnavailable = availability === 'unsupported' || availability === 'missing_voice';

  const cancelSpeech = useCallback(() => {
    if (supported && typeof window !== 'undefined') {
      window.speechSynthesis?.cancel();
    }
    utteranceRef.current = null;
    setPlaybackStatus((prev) => (prev === 'playing' || prev === 'paused' ? 'idle' : prev));
  }, [supported]);

  // Load installed browser voices immediately and subscribe to voiceschanged
  useEffect(() => {
    if (!supported) {
      setVoicesLoaded(true);
      setPlaybackStatus('unsupported');
      return;
    }

    const loadVoices = () => {
      const list = window.speechSynthesis?.getVoices?.() ?? [];
      setVoices(list);
      if (list.length > 0) {
        setVoicesLoaded(true);
      }
    };

    loadVoices();
    const timer = window.setTimeout(() => setVoicesLoaded(true), 600);

    if (typeof window.speechSynthesis?.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      return () => {
        window.clearTimeout(timer);
        window.speechSynthesis?.removeEventListener?.('voiceschanged', loadVoices);
      };
    }

    return () => window.clearTimeout(timer);
  }, [supported]);

  // Stop speech cleanly on unmount
  useEffect(() => {
    return () => {
      if (supported && typeof window !== 'undefined') {
        window.speechSynthesis?.cancel?.();
      }
    };
  }, [supported]);

  // Cancel speech immediately whenever audio language changes
  useEffect(() => {
    cancelSpeech();
    setPlaybackError(null);
  }, [activeAudioLanguage, cancelSpeech]);

  // External stop signal (e.g., modal Pause / close)
  useEffect(() => {
    if (onStopSignal > 0) {
      cancelSpeech();
    }
  }, [cancelSpeech, onStopSignal]);

  const handleSelectAudioLanguage = useCallback(
    (nextLang: SupportedLanguage) => {
      cancelSpeech();
      setPlaybackError(null);

      if (onSelectAudioLanguage) {
        onSelectAudioLanguage(nextLang);
      } else {
        setInternalAudioLanguage(nextLang);
      }

      // Fetch uncached audio language using original POST /intelligence/analyze payload
      if (!cachedMessagesByLanguage[nextLang] && onRequestAudioLanguage && canRequestAudioLanguage) {
        void onRequestAudioLanguage(nextLang);
      }
    },
    [
      cachedMessagesByLanguage,
      canRequestAudioLanguage,
      cancelSpeech,
      onRequestAudioLanguage,
      onSelectAudioLanguage,
    ],
  );

  const handleRetryAudio = useCallback(() => {
    if (onRequestAudioLanguage && canRequestAudioLanguage) {
      void onRequestAudioLanguage(activeAudioLanguage);
    }
  }, [activeAudioLanguage, canRequestAudioLanguage, onRequestAudioLanguage]);

  const handlePlay = useCallback(() => {
    setPlaybackError(null);
    if (!supported) {
      setPlaybackStatus('unsupported');
      return;
    }
    if (!activeAudioMessage || isLoadingAudio) {
      return;
    }

    // Re-read voices fresh right before speaking in case voices populated late
    const currentVoices = window.speechSynthesis?.getVoices?.() ?? voices;
    const resolvedVoice = selectMatchingBrowserVoice(currentVoices, targetLocale);

    if (!resolvedVoice) {
      setPlaybackStatus('missing_voice');
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new window.SpeechSynthesisUtterance(activeAudioMessage.voice_message);
      utterance.voice = resolvedVoice;
      utterance.lang = targetLocale;
      utterance.rate = 0.96;

      utterance.onstart = () => setPlaybackStatus('playing');
      utterance.onpause = () => setPlaybackStatus('paused');
      utterance.onresume = () => setPlaybackStatus('playing');
      utterance.onend = () => {
        utteranceRef.current = null;
        setPlaybackStatus('ended');
      };
      utterance.onerror = () => {
        utteranceRef.current = null;
        setPlaybackStatus('error');
        setPlaybackError('Audio playback could not be started on this device.');
      };

      utteranceRef.current = utterance;
      setPlaybackStatus('playing');
      window.speechSynthesis.speak(utterance);
    } catch {
      setPlaybackStatus('error');
      setPlaybackError('Audio playback failed. Please review the transcript below.');
    }
  }, [activeAudioMessage, isLoadingAudio, supported, targetLocale, voices]);

  const handlePause = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis?.pause?.();
    setPlaybackStatus('paused');
  }, [supported]);

  const handleResume = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis?.resume?.();
    setPlaybackStatus('playing');
  }, [supported]);

  const handleStop = useCallback(() => {
    cancelSpeech();
    setPlaybackStatus('idle');
  }, [cancelSpeech]);

  const canPlay = Boolean(activeAudioMessage && !isLoadingAudio && supported && matchingVoice);

  const cachedLanguageFlags: Partial<Record<SupportedLanguage, boolean>> = {
    en: Boolean(cachedMessagesByLanguage.en),
    te: Boolean(cachedMessagesByLanguage.te),
    hi: Boolean(cachedMessagesByLanguage.hi),
  };

  const availabilityText =
    availability === 'available'
      ? `${t.emotionalAppeal.availability.available} (${matchingVoice?.name} · ${targetLocale})`
      : availability === 'loading'
        ? t.emotionalAppeal.availability.loading
        : availability === 'unsupported'
          ? t.emotionalAppeal.availability.unsupported
          : `${t.emotionalAppeal.availability.missingVoice} (${targetLocale})`;

  return (
    <section
      aria-label={t.emotionalAppeal.companionHeading}
      className={`rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] space-y-5 ${
        compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-editorial text-[1.5rem] font-medium text-[#251C21]">
            {t.emotionalAppeal.companionHeading}
          </h2>
          <p className="flex items-center gap-1.5 font-body text-[12.5px] text-[#78656E]">
            {availability === 'available' ? (
              <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#681332]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 shrink-0 text-[#B85C7C]" aria-hidden="true" />
            )}
            <span>{availabilityText}</span>
          </p>
        </div>

        {/* Subtle animated waveform honoring prefers-reduced-motion */}
        <div aria-hidden="true" className="flex h-10 items-center gap-1 px-1">
          {WAVE_BARS.map((height, idx) => (
            <span
              key={idx}
              style={{
                height: playbackStatus === 'playing' ? `${Math.round(height * 32)}px` : '8px',
                transitionDelay: `${idx * 30}ms`,
              }}
              className={`w-1 rounded-full transition-[height,background-color] duration-300 motion-reduce:transition-none ${
                playbackStatus === 'playing'
                  ? 'bg-[#681332] animate-pulse motion-reduce:animate-none'
                  : 'bg-[#EED6DF]'
              }`}
            />
          ))}
        </div>
      </div>

      <VoiceLanguageSelector
        selectedLanguage={activeAudioLanguage}
        onSelectLanguage={handleSelectAudioLanguage}
        cachedLanguages={cachedLanguageFlags}
      />

      <VoiceTranscript
        englishTranscript={englishTranscript}
        audioLanguage={activeAudioLanguage}
        audioMessage={activeAudioMessage}
        isLoadingAudio={isLoadingAudio}
        audioFetchError={audioFetchError}
        voiceUnavailable={voiceUnavailable}
        canLoadAudio={Boolean(onRequestAudioLanguage && canRequestAudioLanguage)}
        onRetryAudio={handleRetryAudio}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <VoicePlaybackControls
          playbackStatus={playbackStatus}
          canPlay={canPlay}
          onPlay={handlePlay}
          onPause={handlePause}
          onResume={handleResume}
          onReplay={handlePlay}
          onStop={handleStop}
        />

        {playbackError && (
          <p role="alert" className="font-body text-[12.5px] text-[#8C1D40]">
            {playbackError}
          </p>
        )}
      </div>

      {!compact && (
        <p className="font-body text-[12px] text-[#78656E]">
          {t.emotionalAppeal.pendingBuildVoiceNotice}
        </p>
      )}
    </section>
  );
}
