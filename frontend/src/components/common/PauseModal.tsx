import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  ChevronDown,
  PauseCircle,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { OpportunityCostCalculator } from "@/components/common/OpportunityCostCalculator";
import { VoiceCompanion } from "@/components/common/VoiceCompanion";
import type { VoiceAudioUrlsByLocale, VoiceMessagesByLocale } from "@/types/investigation";

interface PauseModalProps {
  open: boolean;
  onClose: () => void;
  defaultPrice?: number;
  /** Backend `voice_message` string for Vernacular Interrupt Mode. */
  voiceMessage?: string;
  /** Backend `locale` string (e.g. "en-IN", "te-IN", "hi-IN"). */
  voiceLocale?: string;
  /** Optional backend localized voice message map. */
  localizedVoiceMessages?: VoiceMessagesByLocale;
  /** Optional primary audio URL matching `voiceLocale`. */
  audioUrl?: string;
  /** Optional locale-specific audio URLs. */
  localizedAudioUrls?: VoiceAudioUrlsByLocale;
  /** True when the backend explicitly flagged `intervention_required: true`. */
  interventionRequired?: boolean;
  /** Hide embedded Voice Companion (audio lives on Emotional Appeal page). */
  hideVoice?: boolean;
  /** Called when the user selects "Pause". */
  onPause?: () => void;
  /** Called when the user selects "Save to Diary". */
  onSaveToDiary?: () => void;
  /** Whether this investigation has already been saved to the Influence Diary. */
  diarySaved?: boolean;
  /** Called when the user selects "Continue Anyway". */
  onContinueAnyway?: () => void;
}

const CHECKLIST_KEYS = ["need", "verified", "prices", "withoutOffer"] as const;

export function PauseModal({
  open,
  onClose,
  defaultPrice,
  voiceMessage,
  voiceLocale,
  localizedVoiceMessages,
  audioUrl,
  localizedAudioUrls,
  interventionRequired = false,
  hideVoice = false,
  onPause,
  onSaveToDiary,
  diarySaved = false,
  onContinueAnyway,
}: PauseModalProps) {
  const { t } = useTranslation();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [stopSignal, setStopSignal] = useState(0);
  const [showCalculator, setShowCalculator] = useState(false);

  // Stop any playing speech on close and allow Escape key dismissal
  useEffect(() => {
    if (!open) {
      setStopSignal((prev) => prev + 1);
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setStopSignal((prev) => prev + 1);
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handlePauseAction = () => {
    setStopSignal((prev) => prev + 1);
    if (onPause) {
      onPause();
    } else {
      onClose();
    }
  };

  const handleSaveToDiaryAction = () => {
    onSaveToDiary?.();
  };

  const handleContinueAction = () => {
    setStopSignal((prev) => prev + 1);
    if (onContinueAnyway) {
      onContinueAnyway();
    } else {
      onClose();
    }
  };

  const hasVoiceSection =
    !hideVoice &&
    (Boolean(voiceMessage?.trim()) ||
      Boolean(localizedVoiceMessages && Object.keys(localizedVoiceMessages).length > 0));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      aria-describedby="pause-modal-description"
    >
      <button
        type="button"
        aria-label={t("quickCheck.close")}
        onClick={handleContinueAction}
        className="absolute inset-0 bg-[#251C21]/50 backdrop-blur-[1px]"
      />
      <div className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E5D9DD] bg-[#F8F4EE] p-4 shadow-2xl sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-start gap-2.5">
            <div className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5E8ED] text-[#681332]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#681332]">
                {interventionRequired
                  ? t("pause.interventionEyebrow")
                  : t("pause.quickCheckEyebrow")}
              </p>
              <h2
                id="pause-modal-title"
                className="font-display text-lg font-extrabold leading-snug text-[#251C21] sm:text-xl"
              >
                {t("quickCheck.title")}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={handleContinueAction}
            aria-label={t("quickCheck.close")}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#665860] hover:bg-[#EED6DF]/70 hover:text-[#681332]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p
          id="pause-modal-description"
          className="mt-2.5 text-xs leading-relaxed text-[#3B3036] sm:text-sm"
        >
          {t("pause.neutralLead")}
        </p>

        {/* Vernacular Interrupt Mode Voice Companion inside modal */}
        {hasVoiceSection && (
          <div className="mt-3.5">
            <VoiceCompanion
              text={voiceMessage}
              locale={voiceLocale}
              localizedMessages={localizedVoiceMessages}
              audioUrl={audioUrl}
              localizedAudioUrls={localizedAudioUrls}
              isIntervention={interventionRequired}
              compact
              stopSignal={stopSignal}
            />
          </div>
        )}

        {/* Neutral reflection checklist */}
        <ul className="mt-3.5 space-y-2 rounded-2xl border border-[#E5D9DD] bg-white p-3.5 sm:p-4">
          {CHECKLIST_KEYS.map((key) => (
            <li key={key}>
              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#251C21] sm:text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(checked[key])}
                  onChange={(e) =>
                    setChecked((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#681332]"
                />
                <span>{t(`emotional.checklist.${key}`)}</span>
              </label>
            </li>
          ))}
        </ul>

        {/* Collapsible Opportunity-cost calculator keeps 360px modal compact */}
        <div className="mt-3.5">
          <button
            type="button"
            onClick={() => setShowCalculator((prev) => !prev)}
            aria-expanded={showCalculator}
            className="flex min-h-10 w-full items-center justify-between rounded-xl border border-[#E5D9DD] bg-white px-3.5 py-2 text-xs font-semibold text-[#681332] hover:bg-[#F5E8ED]"
          >
            <span>{t("opportunityCost.title")}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${showCalculator ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
          {showCalculator && (
            <div className="mt-2">
              <OpportunityCostCalculator defaultPrice={defaultPrice} />
            </div>
          )}
        </div>

        {/* Diary saved feedback */}
        {diarySaved && (
          <p
            role="status"
            aria-live="polite"
            className="mt-3 rounded-xl border border-[#B7DEC6] bg-[#EAF5EE] px-3 py-2 text-xs font-semibold text-[#1D6F42]"
          >
            {t("pause.savedToDiaryNotice")}
          </p>
        )}

        {/* Primary 3 action options: Pause, Save to Diary, Continue Anyway */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handlePauseAction}
              className="w-full justify-center sm:w-auto"
            >
              <PauseCircle className="h-4 w-4" aria-hidden="true" />
              {t("pause.actionPause")}
            </Button>

            {onSaveToDiary && (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleSaveToDiaryAction}
                disabled={diarySaved}
                className="w-full justify-center border-[#681332]/40 text-[#681332] sm:w-auto"
              >
                {diarySaved ? (
                  <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                )}
                {diarySaved ? t("pause.savedToDiary") : t("pause.actionSaveToDiary")}
              </Button>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={handleContinueAction}
            className="w-full justify-center text-[#3B3036] sm:w-auto"
          >
            {t("pause.actionContinue")}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-[#665860]">
          {t("disclaimer.message")}
        </p>
      </div>
    </div>
  );
}
