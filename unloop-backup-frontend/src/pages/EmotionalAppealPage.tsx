import {ArrowRight, Eye, Headphones, PauseCircle} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {EmotionalTriggerCard} from '@/src/components/voice/EmotionalTriggerCard';
import {PauseAndReflectModal} from '@/src/components/voice/PauseAndReflectModal';
import {ReflectionPanel} from '@/src/components/voice/ReflectionPanel';
import {VoiceCompanion} from '@/src/components/voice/VoiceCompanion';
import {APP_ROUTES} from '@/src/config/navigation';
import {useInvestigation} from '@/src/context/InvestigationContext';
import {useLanguage} from '@/src/context/LanguageContext';
import {usePreviewMode} from '@/src/context/PreviewModeContext';
import type {EmotionalAppealViewModel} from '@/src/types/voice';
import {mapBackendToVoiceViewModel} from '@/src/utils/voiceEngine';

/**
 * UNLOOP Emotional Appeal & Vernacular Voice Companion Page.
 *
 * Consumes existing `InvestigationContext` and `LanguageContext` verbatim.
 * Triggers Pause & Reflect strictly from backend `intervention_required`
 * and prevents repeated modal interruptions for the same investigation.
 */
export function EmotionalAppealPage() {
  const {t} = useLanguage();
  const {isPreviewMode} = usePreviewMode();
  const {
    activeInvestigation,
    analysisResult,
    audioLanguage,
    setAudioLanguage,
    voiceResponsesByLanguage,
    hasOriginalAnalyzePayload,
    isFetchingVoiceLanguage,
    voiceFetchError,
    fetchVoiceForLanguage,
  } = useInvestigation();

  const [sampleModel, setSampleModel] = useState<EmotionalAppealViewModel | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Track which investigation IDs already presented the automatic intervention modal
  const dismissedForRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    document.title = t.emotionalAppeal.workspaceTitle;
  }, [t.emotionalAppeal.workspaceTitle]);

  const viewModel = useMemo<EmotionalAppealViewModel>(() => {
    if (isPreviewMode && sampleModel) {
      return sampleModel;
    }
    if (isPreviewMode) {
      return mapBackendToVoiceViewModel(null, null, audioLanguage);
    }
    return mapBackendToVoiceViewModel(
      activeInvestigation,
      analysisResult,
      audioLanguage,
      voiceResponsesByLanguage,
    );
  }, [
    activeInvestigation,
    analysisResult,
    audioLanguage,
    isPreviewMode,
    sampleModel,
    voiceResponsesByLanguage,
  ]);

  const investigationKey =
    viewModel.meta.investigationId !== null
      ? `inv-${viewModel.meta.investigationId}`
      : viewModel.hasAnalysisResult && !viewModel.isSample
        ? 'inv-active'
        : null;

  // Open intervention modal once per investigation strictly from backend intervention_required.
  useEffect(() => {
    if (
      investigationKey &&
      viewModel.hasAnalysisResult &&
      !viewModel.isSample &&
      viewModel.interventionRequired &&
      !dismissedForRef.current.has(investigationKey)
    ) {
      dismissedForRef.current.add(investigationKey);
      setIsModalOpen(true);
    }
  }, [
    investigationKey,
    viewModel.hasAnalysisResult,
    viewModel.interventionRequired,
    viewModel.isSample,
  ]);

  const handleLoadSample = async () => {
    if (!import.meta.env.DEV || !isPreviewMode) return;
    const mod = await import('@/src/data/previewSampleVoice');
    setSampleModel(mod.FICTIONAL_PREVIEW_VOICE);
  };

  const investigationPath = isPreviewMode ? '/preview/investigation' : APP_ROUTES.investigation;

  const metaItems = [
    viewModel.meta.productName ? {label: 'Product', value: viewModel.meta.productName} : null,
    viewModel.meta.investigationId !== null
      ? {label: t.investigation.notices.recordIdLabel, value: `#${viewModel.meta.investigationId}`}
      : null,
    viewModel.influenceScore !== null
      ? {label: 'Influence score', value: `${viewModel.influenceScore} / 100`}
      : null,
  ].filter((item): item is {label: string; value: string} => item !== null);

  return (
    <div className="mx-auto w-full max-w-[920px] space-y-7">
      <header className="space-y-4">
        {viewModel.isSample && (
          <div
            role="note"
            className="rounded-lg border border-[#B85C7C]/50 bg-[#EED6DF]/40 px-4 py-3 font-body text-[13px] text-[#4E0E26]"
          >
            <strong className="font-semibold">Fictional Sample Voice Companion — Preview Only.</strong>{' '}
            Placeholder English, Telugu, and Hindi messages for visual and playback inspection only;
            never stored in shared state or sent to the backend.
          </div>
        )}

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-editorial text-[2rem] sm:text-[2.5rem] font-medium leading-[1.15] tracking-[-0.015em] text-[#251C21]">
              {t.emotionalAppeal.heading}
            </h1>
            <p className="mt-2 font-body text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#78656E]">
              {t.emotionalAppeal.subtitle}
            </p>
          </div>

          {viewModel.hasAnalysisResult && viewModel.interventionRequired && (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#681332] px-4 py-2 font-body text-[13.5px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
            >
              <PauseCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.emotionalAppeal.openInterventionCta}</span>
            </button>
          )}
        </div>

        {metaItems.length > 0 && (
          <dl className="flex flex-wrap gap-x-6 gap-y-2 border-t border-b border-[#E5D5DA] py-3 font-body text-[13px]">
            {metaItems.map((item) => (
              <div key={item.label} className="flex items-baseline gap-1.5 min-w-0">
                <dt className="text-[#78656E]">{item.label}:</dt>
                <dd className="font-medium text-[#251C21] tabular-nums break-words">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      {!viewModel.hasActiveInvestigation ? (
        <div className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] px-6 py-12 sm:px-10 sm:py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EED6DF]/45 text-[#681332]">
            <Headphones className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-5 font-editorial text-[1.75rem] font-medium text-[#251C21]">
            {t.emotionalAppeal.emptyStateTitle}
          </h2>
          <p className="mx-auto mt-2.5 max-w-[520px] font-body text-[14.5px] leading-relaxed text-[#78656E]">
            {t.emotionalAppeal.emptyStateDescription}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={investigationPath}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#681332] px-5 py-2.5 font-body text-[14px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
            >
              <span>{t.emotionalAppeal.startInvestigationCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            {import.meta.env.DEV && isPreviewMode && (
              <button
                type="button"
                onClick={() => void handleLoadSample()}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#B85C7C]/45 bg-[#EED6DF]/30 px-4 py-2.5 font-body text-[13.5px] font-medium text-[#4E0E26] hover:border-[#681332]"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Preview Fictional Voice Sample</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-7">
          {isPreviewMode && sampleModel && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSampleModel(null);
                  setIsModalOpen(false);
                }}
                className="cursor-pointer font-body text-[12.5px] font-medium text-[#681332] hover:underline"
              >
                Clear fictional preview
              </button>
            </div>
          )}

          {!viewModel.hasAnalysisResult && (
            <div
              role="status"
              className="rounded-xl border border-[#E5D5DA] bg-[#EED6DF]/25 px-5 py-4 font-body text-[13.5px] leading-relaxed text-[#5C4A52]"
            >
              <p className="font-semibold text-[#251C21]">
                {t.emotionalAppeal.analysisPendingTitle}
              </p>
              <p className="mt-1">{t.emotionalAppeal.analysisPendingDescription}</p>
            </div>
          )}

          <VoiceCompanion
            cachedMessagesByLanguage={viewModel.cachedMessagesByLanguage}
            audioLanguage={audioLanguage}
            onSelectAudioLanguage={setAudioLanguage}
            onRequestAudioLanguage={
              !isPreviewMode && !viewModel.isSample ? fetchVoiceForLanguage : undefined
            }
            canRequestAudioLanguage={
              !isPreviewMode && !viewModel.isSample && hasOriginalAnalyzePayload
            }
            isLoadingAudio={!isPreviewMode && isFetchingVoiceLanguage}
            audioFetchError={!isPreviewMode ? (voiceFetchError?.message ?? null) : null}
            fallbackMessage={viewModel.voiceResponse}
          />

          <EmotionalTriggerCard
            emotionalAppealStatus={viewModel.emotionalAppealStatus}
            emotionalTriggers={viewModel.emotionalTriggers}
            emotionalExplanation={viewModel.emotionalExplanation}
            relevantTechniques={viewModel.relevantTechniques}
          />

          <ReflectionPanel />
        </div>
      )}

      <PauseAndReflectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        cachedMessagesByLanguage={viewModel.cachedMessagesByLanguage}
        audioLanguage={audioLanguage}
        onSelectAudioLanguage={setAudioLanguage}
        onRequestAudioLanguage={
          !isPreviewMode && !viewModel.isSample ? fetchVoiceForLanguage : undefined
        }
        canRequestAudioLanguage={
          !isPreviewMode && !viewModel.isSample && hasOriginalAnalyzePayload
        }
        isLoadingAudio={!isPreviewMode && isFetchingVoiceLanguage}
        audioFetchError={!isPreviewMode ? (voiceFetchError?.message ?? null) : null}
        defaultDescription={viewModel.meta.advertisementText ?? ''}
        defaultSourceUrl={viewModel.meta.sourceUrl ?? undefined}
      />
    </div>
  );
}
