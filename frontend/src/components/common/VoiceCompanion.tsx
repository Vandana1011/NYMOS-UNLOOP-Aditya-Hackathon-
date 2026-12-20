import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Pause, Play, RotateCcw, Volume2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { usePreferences } from "@/context/PreferencesContext";
import {
  findMatchingSpeechVoice,
  LANGUAGE_TO_LOCALE,
  LOCALE_TO_LANGUAGE,
  normalizeVoiceLocale,
  SUPPORTED_VOICE_LOCALES,
} from "@/lib/voiceInterrupt";
import { cn } from "@/lib/utils";
import type {
  SupportedLanguage,
  VoiceAudioUrlsByLocale,
  VoiceLocale,
  VoiceMessagesByLocale,
} from "@/types/investigation";

interface VoiceCompanionProps {
  /** Backend `voice_message` string (rendered verbatim, never invented). */
  text?: string;
  /** Backend `locale` string (e.g. "en-IN", "te-IN", "hi-IN"). */
  locale?: string;
  /** Optional map of backend-provided localized messages by BCP-47 locale. */
  localizedMessages?: VoiceMessagesByLocale;
  /** Optional audio clip URL matching the primary locale (MP3/WAV/OGG). */
  audioUrl?: string;
  /** Optional map of locale-specific neural audio URLs (preferred over browser TTS). */
  localizedAudioUrls?: VoiceAudioUrlsByLocale;
  /** Optional visual hint when backend specifically returned `intervention_required: true`. */
  isIntervention?: boolean;
  /** Renders tighter spacing when embedded inside the Pause Intervention Modal. */
  compact?: boolean;
  /** Allow switching voice language inline (syncs app language preference by default). */
  showLanguageSelector?: boolean;
  /** Sync inline selector changes with the global PreferencesContext language. */
  syncAppLanguage?: boolean;
  /** Optional trigger counter incremented when parent wants to stop playback. */
  stopSignal?: number;
  className?: string;
}

type PlaybackStatus = "idle" | "speaking" | "paused" | "ended";

/**
 * Vernacular Interrupt Mode Voice Companion.
 * Supports `en-IN`, `te-IN`, and `hi-IN` with Play, Pause, Resume, and Replay.
 *
 * Playback strategy:
 * 1) If a backend/pre-generated `audioUrl` is supplied for the selected locale,
 *    plays crisp neural HTML5 `<audio>` — works identically in Chrome, Edge,
 *    Firefox, Safari, and mobile even without OS Telugu/Hindi speech packs.
 * 2) Otherwise uses browser Web Speech API (`SpeechSynthesisUtterance`) and
 *    shows a clear availability notice if the selected locale's voice is absent.
 */
export function VoiceCompanion({
  text = "",
  locale,
  localizedMessages,
  audioUrl,
  localizedAudioUrls,
  isIntervention = false,
  compact = false,
  showLanguageSelector = true,
  syncAppLanguage = true,
  stopSignal,
  className,
}: VoiceCompanionProps) {
  const { t } = useTranslation();
  const { language, setLanguage } = usePreferences();

  const normalizedBackendLocale = normalizeVoiceLocale(locale);
  const [localLocale, setLocalLocale] = useState<VoiceLocale>(
    () =>
      syncAppLanguage
        ? LANGUAGE_TO_LOCALE[language]
        : normalizedBackendLocale ?? LANGUAGE_TO_LOCALE[language]
  );

  useEffect(() => {
    if (syncAppLanguage) {
      setLocalLocale(LANGUAGE_TO_LOCALE[language]);
    }
  }, [language, syncAppLanguage]);

  const selectedLocale = syncAppLanguage ? LANGUAGE_TO_LOCALE[language] : localLocale;

  // Choose backend text and audio strictly from provided fields (never invent claims)
  const resolved = useMemo(() => {
    const exactLocalized = localizedMessages?.[selectedLocale]?.trim();
    if (exactLocalized) {
      return {
        message: exactLocalized,
        messageLocale: selectedLocale,
        audioSrc:
          localizedAudioUrls?.[selectedLocale] ??
          (normalizedBackendLocale === selectedLocale ? audioUrl : undefined),
        localeFallback: false,
      };
    }
    const primary = text.trim();
    if (primary && normalizedBackendLocale === selectedLocale) {
      return {
        message: primary,
        messageLocale: normalizedBackendLocale,
        audioSrc: localizedAudioUrls?.[selectedLocale] ?? audioUrl,
        localeFallback: false,
      };
    }
    if (primary) {
      const shownLocale = normalizedBackendLocale ?? selectedLocale;
      return {
        message: primary,
        messageLocale: shownLocale,
        audioSrc: localizedAudioUrls?.[shownLocale] ?? audioUrl,
        localeFallback: Boolean(
          normalizedBackendLocale && normalizedBackendLocale !== selectedLocale
        ),
      };
    }
    return {
      message: "",
      messageLocale: selectedLocale,
      audioSrc: localizedAudioUrls?.[selectedLocale],
      localeFallback: false,
    };
  }, [
    audioUrl,
    localizedAudioUrls,
    localizedMessages,
    normalizedBackendLocale,
    selectedLocale,
    text,
  ]);

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voicesChecked, setVoicesChecked] = useState(false);
  const [status, setStatus] = useState<PlaybackStatus>("idle");
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [audioLoadFailed, setAudioLoadFailed] = useState(false);
  const utteranceTokenRef = useRef(0);
  const replayTimerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const ttsSupported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window;

  const activeAudioSrc = !audioLoadFailed ? resolved.audioSrc : undefined;
  const usingAudioElement = Boolean(activeAudioSrc);

  const stopAllPlayback = useCallback(() => {
    utteranceTokenRef.current += 1;
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // Ignore media reset errors safely
      }
    }
    if (ttsSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore restricted browser errors cleanly
      }
    }
  }, [ttsSupported]);

  useEffect(() => {
    if (!ttsSupported) {
      setVoicesChecked(true);
      return;
    }
    const syncVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0) setVoicesChecked(true);
    };
    syncVoices();
    const retryShort = window.setTimeout(syncVoices, 300);
    const retryLong = window.setTimeout(() => {
      syncVoices();
      setVoicesChecked(true);
    }, 1200);
    window.speechSynthesis.addEventListener?.("voiceschanged", syncVoices);
    return () => {
      window.clearTimeout(retryShort);
      window.clearTimeout(retryLong);
      window.speechSynthesis.removeEventListener?.("voiceschanged", syncVoices);
      stopAllPlayback();
    };
  }, [ttsSupported, stopAllPlayback]);

  // Stop playback when parent explicitly signals (e.g., modal Pause / Continue / close)
  useEffect(() => {
    if (stopSignal === undefined || stopSignal === 0) return;
    stopAllPlayback();
    setStatus("idle");
  }, [stopSignal, stopAllPlayback]);

  // Reset state whenever message, locale, or audio source changes
  useEffect(() => {
    stopAllPlayback();
    setStatus("idle");
    setPlaybackError(null);
    setAudioLoadFailed(false);
  }, [resolved.message, resolved.messageLocale, resolved.audioSrc, stopAllPlayback]);

  const matchingVoice = useMemo(
    () => findMatchingSpeechVoice(voices, resolved.messageLocale),
    [voices, resolved.messageLocale]
  );

  const hasMessage = Boolean(resolved.message);
  const voiceUnavailable = !usingAudioElement && ttsSupported && voicesChecked && !matchingVoice;
  const supported = usingAudioElement || ttsSupported;
  const canPlay = supported && hasMessage && !voiceUnavailable;

  const speakWithSynthesis = useCallback(() => {
    if (!ttsSupported || !resolved.message) return;
    stopAllPlayback();
    setPlaybackError(null);

    const token = utteranceTokenRef.current + 1;
    utteranceTokenRef.current = token;

    const launch = () => {
      if (utteranceTokenRef.current !== token) return;
      try {
        const utterance = new SpeechSynthesisUtterance(resolved.message);
        utterance.lang = resolved.messageLocale;
        if (matchingVoice) utterance.voice = matchingVoice;
        utterance.rate = 0.95;
        utterance.pitch = 1;

        utterance.onstart = () => {
          if (utteranceTokenRef.current === token) setStatus("speaking");
        };
        utterance.onpause = () => {
          if (utteranceTokenRef.current === token) setStatus("paused");
        };
        utterance.onresume = () => {
          if (utteranceTokenRef.current === token) setStatus("speaking");
        };
        utterance.onend = () => {
          if (utteranceTokenRef.current === token) setStatus("ended");
        };
        utterance.onerror = (event) => {
          if (utteranceTokenRef.current !== token) return;
          if (event.error === "canceled" || event.error === "interrupted") {
            setStatus("idle");
            return;
          }
          setStatus("idle");
          setPlaybackError(t("voiceCompanion.playbackError", { lang: resolved.messageLocale }));
        };

        window.speechSynthesis.speak(utterance);
        setStatus("speaking");
      } catch {
        setStatus("idle");
        setPlaybackError(t("voiceCompanion.playbackError", { lang: resolved.messageLocale }));
      }
    };

    // Tiny delay after cancel() avoids dropped utterances in Chromium browsers
    replayTimerRef.current = window.setTimeout(launch, 40);
  }, [ttsSupported, resolved.message, resolved.messageLocale, matchingVoice, stopAllPlayback, t]);

  const playAudioElement = useCallback(
    (fromStart: boolean) => {
      const el = audioRef.current;
      if (!el || !activeAudioSrc) return;
      setPlaybackError(null);
      if (fromStart) {
        el.currentTime = 0;
      }
      el.play()
        .then(() => {
          setStatus("speaking");
        })
        .catch(() => {
          setStatus("idle");
          setPlaybackError(t("voiceCompanion.playbackError", { lang: resolved.messageLocale }));
        });
    },
    [activeAudioSrc, resolved.messageLocale, t]
  );

  const handlePlay = () => {
    if (!canPlay) return;
    if (status === "paused") {
      handleResume();
      return;
    }
    if (usingAudioElement) {
      playAudioElement(true);
      return;
    }
    speakWithSynthesis();
  };

  const handlePause = () => {
    if (!canPlay || status !== "speaking") return;
    if (usingAudioElement && audioRef.current) {
      audioRef.current.pause();
      setStatus("paused");
      return;
    }
    try {
      window.speechSynthesis.pause();
      setStatus("paused");
    } catch {
      stopAllPlayback();
      setStatus("idle");
    }
  };

  const handleResume = () => {
    if (!canPlay || status !== "paused") return;
    if (usingAudioElement) {
      playAudioElement(false);
      return;
    }
    try {
      window.speechSynthesis.resume();
      setStatus("speaking");
    } catch {
      speakWithSynthesis();
    }
  };

  const handleReplay = () => {
    if (!canPlay) return;
    if (usingAudioElement) {
      playAudioElement(true);
      return;
    }
    speakWithSynthesis();
  };

  const handleLocaleSelect = (nextLocale: VoiceLocale) => {
    const nextLang: SupportedLanguage = LOCALE_TO_LANGUAGE[nextLocale];
    if (syncAppLanguage) {
      setLanguage(nextLang);
    } else {
      setLocalLocale(nextLocale);
    }
  };

  const statusLabel =
    status === "speaking"
      ? t("voiceCompanion.statusSpeaking")
      : status === "paused"
      ? t("voiceCompanion.statusPaused")
      : status === "ended"
      ? t("voiceCompanion.statusEnded")
      : t("voiceCompanion.statusReady");

  return (
    <section
      aria-label={t("voiceCompanion.title")}
      className={cn(
        "min-w-0 rounded-2xl border border-[#E5D9DD] bg-white",
        compact ? "p-3.5 sm:p-4" : "p-4 sm:p-5",
        isIntervention && "border-[#D9B675] bg-[#FFFCF7]",
        className
      )}
    >
      {/* Hidden native audio element for bundled/backend neural voices (en-IN, te-IN, hi-IN) */}
      {activeAudioSrc && (
        <audio
          ref={audioRef}
          src={activeAudioSrc}
          preload="metadata"
          onPlay={() => setStatus("speaking")}
          onPause={() => {
            if (audioRef.current && !audioRef.current.ended && audioRef.current.currentTime > 0) {
              setStatus("paused");
            }
          }}
          onEnded={() => setStatus("ended")}
          onError={() => {
            // Seamlessly fall back to browser Web Speech API if MP3 fails to load
            setAudioLoadFailed(true);
            setStatus("idle");
          }}
        />
      )}

      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-start gap-2.5">
          <div
            className={cn(
              "inline-flex shrink-0 items-center justify-center rounded-xl bg-[#F5E8ED] text-[#681332]",
              compact ? "h-9 w-9" : "h-10 w-10"
            )}
          >
            <Volume2 className={compact ? "h-4 w-4" : "h-5 w-5"} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3
              className={cn(
                "font-display font-bold text-[#251C21]",
                compact ? "text-sm" : "text-base"
              )}
            >
              {t("voiceCompanion.title")}
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-[#665860]">
              {t("voiceCompanion.subtitle")}
            </p>
          </div>
        </div>
        <span
          className="inline-flex shrink-0 items-center rounded-full border border-[#E5D9DD] bg-[#F8F4EE] px-2.5 py-0.5 text-[11px] font-bold text-[#681332]"
          title={`Locale: ${resolved.messageLocale}`}
        >
          {resolved.messageLocale}
        </span>
      </div>

      {/* Inline English / Telugu / Hindi selector (wraps cleanly at 360px) */}
      {showLanguageSelector && (
        <div
          role="group"
          aria-label={t("voiceCompanion.selectLanguage")}
          className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl border border-[#E5D9DD] bg-[#F8F4EE] p-1"
        >
          {SUPPORTED_VOICE_LOCALES.map((opt) => {
            const active = selectedLocale === opt.locale;
            return (
              <button
                key={opt.locale}
                type="button"
                aria-pressed={active}
                onClick={() => handleLocaleSelect(opt.locale)}
                className={cn(
                  "min-h-9 min-w-0 rounded-lg px-2 py-1 text-center text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]",
                  active
                    ? "bg-[#681332] text-[#F8F4EE] shadow-xs"
                    : "text-[#3B3036] hover:bg-[#EED6DF]/60 hover:text-[#681332]"
                )}
              >
                <span className="block truncate">{opt.nativeLabel}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Backend voice_message text display (always visible even without audio) */}
      <div className="mt-3 rounded-xl border border-[#E5D9DD] bg-[#F8F4EE] p-3.5">
        {hasMessage ? (
          <>
            <p
              lang={resolved.messageLocale}
              className="break-words text-sm leading-relaxed text-[#251C21]"
            >
              {resolved.message}
            </p>
            {resolved.localeFallback && (
              <p className="mt-2 text-[11px] font-medium text-[#665860]">
                {t("voiceCompanion.localeFallbackNotice", {
                  requested: selectedLocale,
                  shown: resolved.messageLocale,
                })}
              </p>
            )}
          </>
        ) : (
          <p className="text-xs leading-relaxed text-[#665860]">
            {t("voiceCompanion.noMessageAvailable")}
          </p>
        )}
      </div>

      {/* Live status & playback controls: Play, Pause, Resume, Replay */}
      {!supported ? (
        <p
          role="status"
          className="mt-3 flex items-start gap-2 rounded-xl border border-[#E9CFA0] bg-[#FCF4E2] px-3 py-2.5 text-xs leading-relaxed text-[#915B00]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t("voiceCompanion.unsupported")}</span>
        </p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <Button
              type="button"
              size="sm"
              variant="primary"
              onClick={handlePlay}
              disabled={!canPlay || status === "speaking" || status === "paused"}
              aria-label={t("voiceCompanion.play")}
              className="min-h-10 w-full justify-center sm:w-auto"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              {t("voiceCompanion.play")}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handlePause}
              disabled={!canPlay || status !== "speaking"}
              aria-label={t("voiceCompanion.pause")}
              className="min-h-10 w-full justify-center sm:w-auto"
            >
              <Pause className="h-4 w-4" aria-hidden="true" />
              {t("voiceCompanion.pause")}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleResume}
              disabled={!canPlay || status !== "paused"}
              aria-label={t("voiceCompanion.resume")}
              className="min-h-10 w-full justify-center sm:w-auto"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              {t("voiceCompanion.resume")}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleReplay}
              disabled={!canPlay}
              aria-label={t("voiceCompanion.replay")}
              className="min-h-10 w-full justify-center sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t("voiceCompanion.replay")}
            </Button>
          </div>

          <div
            aria-live="polite"
            className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#665860]"
          >
            <span>
              {voiceUnavailable
                ? t("voiceCompanion.statusVoiceMissing", { lang: resolved.messageLocale })
                : statusLabel}
            </span>
            {usingAudioElement ? (
              <span className="truncate font-medium text-[#681332]">
                {t("voiceCompanion.neuralAudioBadge", { lang: resolved.messageLocale })}
              </span>
            ) : (
              matchingVoice && (
                <span className="truncate font-medium text-[#681332]">
                  {matchingVoice.name} ({matchingVoice.lang})
                </span>
              )
            )}
          </div>

          {/* Dedicated audio availability notice when selected locale's voice is unavailable */}
          {voiceUnavailable && (
            <div
              role="status"
              className="mt-2.5 flex items-start gap-2 rounded-xl border border-[#E9CFA0] bg-[#FCF4E2] px-3 py-2.5 text-xs leading-relaxed text-[#915B00]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <p>{t("voiceCompanion.voiceUnavailable", { lang: resolved.messageLocale })}</p>
                <p className="text-[11px] text-[#7A4D00]">
                  {t("voiceCompanion.installVoiceTip", { lang: resolved.messageLocale })}
                </p>
              </div>
            </div>
          )}

          {playbackError && (
            <p
              role="alert"
              className="mt-2.5 flex items-start gap-2 rounded-xl border border-[#E6B8BC] bg-[#FCEBEC] px-3 py-2.5 text-xs leading-relaxed text-[#A32028]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{playbackError}</span>
            </p>
          )}
        </>
      )}
    </section>
  );
}
