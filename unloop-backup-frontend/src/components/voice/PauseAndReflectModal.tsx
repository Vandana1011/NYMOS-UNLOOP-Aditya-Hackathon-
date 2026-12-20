import {BookmarkPlus, CheckCircle2, PauseCircle, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {VoiceCompanion} from '@/src/components/voice/VoiceCompanion';
import {usePreviewMode} from '@/src/context/PreviewModeContext';
import {isApiClientError, isApiConfigured} from '@/src/services/apiClient';
import {createDiaryEntry} from '@/src/services/diaryService';
import type {SupportedLanguage} from '@/src/types/api.types';
import type {BackendVoiceResponse} from '@/src/types/voice';

interface PauseAndReflectModalProps {
  isOpen: boolean;
  onClose: () => void;
  cachedMessagesByLanguage: Partial<Record<SupportedLanguage, BackendVoiceResponse>>;
  audioLanguage?: SupportedLanguage;
  onSelectAudioLanguage?: (lang: SupportedLanguage) => void;
  onRequestAudioLanguage?: (lang: SupportedLanguage) => Promise<BackendVoiceResponse | null>;
  canRequestAudioLanguage?: boolean;
  isLoadingAudio?: boolean;
  audioFetchError?: string | null;
  defaultDescription: string;
  defaultSourceUrl?: string;
}

/**
 * Reusable accessible Vernacular Intervention modal triggered strictly by
 * the backend-provided `intervention_required` flag (never calculated client-side).
 *
 * Actions:
 * 1. Pause — stops speech playback and keeps the modal open to reflect.
 * 2. Save to Diary — saves strictly via POST /diary/ (exposure_type, description, source_url).
 * 3. Continue Anyway — dismisses modal without recording any purchase decision.
 */
export function PauseAndReflectModal({
  isOpen,
  onClose,
  cachedMessagesByLanguage,
  audioLanguage,
  onSelectAudioLanguage,
  onRequestAudioLanguage,
  canRequestAudioLanguage,
  isLoadingAudio,
  audioFetchError,
  defaultDescription,
  defaultSourceUrl,
}: PauseAndReflectModalProps) {
  const {isPreviewMode} = usePreviewMode();
  const [exposureType, setExposureType] = useState('Promotional advertisement');
  const [description, setDescription] = useState(defaultDescription);
  const [stopSignal, setStopSignal] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saved' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDescription(defaultDescription);
      setSaveState('idle');
      setErrorMessage(null);
    }
  }, [defaultDescription, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setStopSignal((n) => n + 1);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handlePause = () => {
    setStopSignal((n) => n + 1);
  };

  const handleDismiss = () => {
    setStopSignal((n) => n + 1);
    onClose();
  };

  const handleSaveToDiary = async () => {
    if (isPreviewMode) {
      setSaveState('error');
      setErrorMessage('Development Preview — Backend Not Connected. Saving to diary is disabled.');
      return;
    }

    if (!isApiConfigured()) {
      setSaveState('error');
      setErrorMessage('Backend connection is not configured yet (VITE_API_BASE_URL is unset).');
      return;
    }

    const trimmedExposure = exposureType.trim();
    if (!trimmedExposure || trimmedExposure.length > 100) {
      setSaveState('error');
      setErrorMessage('Exposure type must be between 1 and 100 characters.');
      return;
    }

    setIsSaving(true);
    setSaveState('idle');
    setErrorMessage(null);

    try {
      await createDiaryEntry({
        exposure_type: trimmedExposure,
        description: description.trim() || undefined,
        source_url: defaultSourceUrl?.trim() || undefined,
      });
      setSaveState('saved');
    } catch (error) {
      setSaveState('error');
      setErrorMessage(
        isApiClientError(error)
          ? error.message
          : 'Unable to save this exposure to your diary. Please try again.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#251C21]/55 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-intervention-title"
    >
      <div className="my-auto w-full max-w-[680px] max-h-[92vh] overflow-y-auto rounded-xl border border-[#E5D5DA] bg-[#F8F4EE] p-5 sm:p-7 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5 text-[#681332]">
            <PauseCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h2
              id="voice-intervention-title"
              className="font-editorial text-[1.6rem] font-medium text-[#251C21]"
            >
              Pause and Reflect
            </h2>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close Pause and Reflect modal"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#78656E] hover:bg-[#EED6DF]/45 hover:text-[#681332]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Embedded Vernacular Voice Companion synced with shared audio language */}
        <VoiceCompanion
          cachedMessagesByLanguage={cachedMessagesByLanguage}
          audioLanguage={audioLanguage}
          onSelectAudioLanguage={onSelectAudioLanguage}
          onRequestAudioLanguage={onRequestAudioLanguage}
          canRequestAudioLanguage={canRequestAudioLanguage}
          isLoadingAudio={isLoadingAudio}
          audioFetchError={audioFetchError}
          compact
          onStopSignal={stopSignal}
        />

        {/* Authenticated POST /diary/ form */}
        <div className="space-y-3 rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-4 sm:p-5">
          <div>
            <label
              htmlFor="voice-diary-exposure"
              className="block font-body text-[13px] font-medium text-[#251C21]"
            >
              Exposure type
            </label>
            <input
              id="voice-diary-exposure"
              type="text"
              maxLength={100}
              value={exposureType}
              onChange={(event) => setExposureType(event.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3.5 font-body text-[13.5px] text-[#251C21]"
            />
          </div>
          <div>
            <label
              htmlFor="voice-diary-description"
              className="block font-body text-[13px] font-medium text-[#251C21]"
            >
              Reflection note
            </label>
            <textarea
              id="voice-diary-description"
              rows={2}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-1 w-full resize-y rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3.5 py-2 font-body text-[13.5px] text-[#251C21]"
            />
          </div>

          {saveState === 'saved' && (
            <p
              role="status"
              className="flex items-center gap-2 font-body text-[13px] font-medium text-[#681332]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Saved to your Exposure Diary on the backend.</span>
            </p>
          )}

          {saveState === 'error' && errorMessage && (
            <p role="alert" className="font-body text-[13px] text-[#8C1D40]">
              {errorMessage}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handlePause}
            className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-4 font-body text-[13.5px] font-medium text-[#251C21] hover:border-[#681332]/40"
          >
            Pause
          </button>
          <button
            type="button"
            disabled={isSaving || isPreviewMode || saveState === 'saved'}
            onClick={() => void handleSaveToDiary()}
            className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#681332] px-4 font-body text-[13.5px] font-medium text-[#F8F4EE] hover:bg-[#4E0E26] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            <span>{isSaving ? 'Saving…' : 'Save to Diary'}</span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-lg px-3.5 font-body text-[13px] font-medium text-[#78656E] hover:text-[#251C21]"
          >
            Continue Anyway
          </button>
        </div>
      </div>
    </div>
  );
}
