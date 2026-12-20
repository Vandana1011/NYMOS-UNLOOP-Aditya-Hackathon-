import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {DecisionEmptyState} from '@/src/components/decision/DecisionEmptyState';
import {DecisionForm} from '@/src/components/decision/DecisionForm';
import {DecisionHistory} from '@/src/components/decision/DecisionHistory';
import {InfluenceAwarenessCard} from '@/src/components/decision/InfluenceAwarenessCard';
import {InvestigationDecisionSummary} from '@/src/components/decision/InvestigationDecisionSummary';
import {OpportunityCostCalculator} from '@/src/components/decision/OpportunityCostCalculator';
import {ReflectionChecklist} from '@/src/components/decision/ReflectionChecklist';
import {PauseAndReflectModal} from '@/src/components/voice/PauseAndReflectModal';
import {useAuth} from '@/src/context/AuthContext';
import {useInvestigation} from '@/src/context/InvestigationContext';
import {useLanguage} from '@/src/context/LanguageContext';
import {usePreviewMode} from '@/src/context/PreviewModeContext';
import {isApiClientError, isApiConfigured} from '@/src/services/apiClient';
import {listDecisions} from '@/src/services/decisionService';
import {listDiaryEntries} from '@/src/services/diaryService';
import {listInvestigations} from '@/src/services/investigationService';
import type {
  DecisionRecord,
  DiaryEntryRecord,
  InvestigationRecord,
  SupportedLanguage,
} from '@/src/types/api.types';
import type {
  DecisionAwarenessModel,
  DecisionHistoryItem,
  DecisionSummaryModel,
  RepeatedExposureEvidence,
} from '@/src/types/decision';
import type {BackendVoiceResponse} from '@/src/types/voice';
import {
  mapActiveInvestigationSummary,
  mapDecisionAwareness,
  matchRepeatedProductExposure,
  resolveDecisionHistory,
} from '@/src/utils/decisionViewModel';
import {mapBackendToVoiceViewModel} from '@/src/utils/voiceEngine';

interface PreviewSampleBundle {
  summary: DecisionSummaryModel;
  awareness: DecisionAwarenessModel;
  exposure: RepeatedExposureEvidence;
  voiceByLanguage: Partial<Record<SupportedLanguage, BackendVoiceResponse>>;
  history: DecisionHistoryItem[];
}

/**
 * UNLOOP Decision Centre Page (Regret & Opportunity-Cost Translator).
 *
 * Strictly preserves backend truthfulness:
 * - Reads active investigation & persuasion_analysis from shared InvestigationContext.
 * - Never recalculates influence_score or triggers intervention_required client-side.
 * - Opportunity-Cost Calculator runs purely locally and never transmits personal finances.
 * - Saves final choices exclusively via confirmed POST /decisions/.
 * - Resolves Decision History via GET /decisions/ + GET /investigations/.
 * - Keeps Pause & Voice Companion audio language independent of the English UI.
 */
export function DecisionCentrePage() {
  const {t} = useLanguage();
  const {isAuthenticated} = useAuth();
  const {isPreviewMode} = usePreviewMode();
  const {
    activeInvestigation,
    analysisResult,
    audioLanguage,
    voiceResponsesByLanguage,
    hasOriginalAnalyzePayload,
    isFetchingVoiceLanguage,
    voiceFetchError,
    setAudioLanguage,
    fetchVoiceForLanguage,
  } = useInvestigation();

  const [sampleBundle, setSampleBundle] = useState<PreviewSampleBundle | null>(null);
  const [isPauseModalOpen, setIsPauseModalOpen] = useState(false);
  const autoOpenedForKeyRef = useRef<string | null>(null);

  // Authenticated backend state for history and diary exposure lookup
  const [decisions, setDecisions] = useState<DecisionRecord[]>([]);
  const [investigationsList, setInvestigationsList] = useState<InvestigationRecord[]>([]);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntryRecord[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [isLoadingDiary, setIsLoadingDiary] = useState(false);

  useEffect(() => {
    document.title = t.decisionCentre.workspaceTitle;
  }, [t.decisionCentre.workspaceTitle]);

  const liveSummary = useMemo(
    () => mapActiveInvestigationSummary(activeInvestigation, analysisResult),
    [activeInvestigation, analysisResult],
  );
  const liveAwareness = useMemo(() => mapDecisionAwareness(analysisResult), [analysisResult]);
  const liveVoiceViewModel = useMemo(
    () =>
      mapBackendToVoiceViewModel(
        activeInvestigation,
        analysisResult,
        audioLanguage,
        voiceResponsesByLanguage,
      ),
    [activeInvestigation, analysisResult, audioLanguage, voiceResponsesByLanguage],
  );

  const summary = isPreviewMode && sampleBundle ? sampleBundle.summary : liveSummary;
  const awareness = isPreviewMode && sampleBundle ? sampleBundle.awareness : liveAwareness;

  const isSampleActive = Boolean(isPreviewMode && sampleBundle);
  const effectiveHasInvestigation = isPreviewMode
    ? isSampleActive
    : liveSummary.hasActiveInvestigation;

  const cachedMessagesByLanguage = isSampleActive
    ? (sampleBundle?.voiceByLanguage ?? {})
    : liveVoiceViewModel.cachedMessagesByLanguage;

  const loadHistoryData = useCallback(
    async (signal?: AbortSignal) => {
      if (isPreviewMode || !isAuthenticated || !isApiConfigured()) {
        return;
      }

      setIsLoadingHistory(true);
      setHistoryError(null);

      try {
        const [decisionsData, investigationsData] = await Promise.all([
          listDecisions(signal),
          listInvestigations(signal).catch(() => [] as InvestigationRecord[]),
        ]);
        if (signal?.aborted) return;
        setDecisions(Array.isArray(decisionsData) ? decisionsData : []);
        setInvestigationsList(Array.isArray(investigationsData) ? investigationsData : []);
      } catch (error) {
        if (signal?.aborted) return;
        if (isApiClientError(error) && error.code === 'ABORTED') return;
        if (isApiClientError(error) && error.code === 'UNAUTHORIZED') {
          setHistoryError('Please sign in again to view your saved decision history.');
        } else {
          setHistoryError(
            isApiClientError(error)
              ? error.message
              : 'Unable to load decision history from the backend.',
          );
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoadingHistory(false);
        }
      }
    },
    [isAuthenticated, isPreviewMode],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadHistoryData(controller.signal);
    return () => controller.abort();
  }, [loadHistoryData]);

  // Load real Exposure Diary records once per authenticated active investigation
  useEffect(() => {
    if (isPreviewMode || !isAuthenticated || !isApiConfigured() || !liveSummary.hasActiveInvestigation) {
      return;
    }

    const controller = new AbortController();
    setIsLoadingDiary(true);
    listDiaryEntries(controller.signal)
      .then((entries) => {
        if (!controller.signal.aborted) {
          setDiaryEntries(Array.isArray(entries) ? entries : []);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setDiaryEntries([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingDiary(false);
        }
      });

    return () => controller.abort();
  }, [isAuthenticated, isPreviewMode, liveSummary.hasActiveInvestigation, liveSummary.investigationId]);

  // Automatically open Pause & Reflect modal once when backend sets intervention_required = true
  useEffect(() => {
    if (isSampleActive || isPreviewMode) return;
    if (!awareness.hasAnalysisResult || !awareness.interventionRequired) return;

    const openKey = `${liveSummary.investigationId ?? 'active'}-intervention`;
    if (autoOpenedForKeyRef.current === openKey) return;
    autoOpenedForKeyRef.current = openKey;
    setIsPauseModalOpen(true);
  }, [
    awareness.hasAnalysisResult,
    awareness.interventionRequired,
    isPreviewMode,
    isSampleActive,
    liveSummary.investigationId,
  ]);

  const exposureEvidence = useMemo<RepeatedExposureEvidence>(() => {
    if (isSampleActive && sampleBundle) {
      return sampleBundle.exposure;
    }
    return matchRepeatedProductExposure(
      liveSummary.productName,
      liveSummary.productUrl,
      diaryEntries,
    );
  }, [diaryEntries, isSampleActive, liveSummary.productName, liveSummary.productUrl, sampleBundle]);

  const historyItems = useMemo<DecisionHistoryItem[]>(() => {
    if (isSampleActive && sampleBundle) {
      return sampleBundle.history;
    }
    return resolveDecisionHistory(decisions, investigationsList, activeInvestigation);
  }, [activeInvestigation, decisions, investigationsList, isSampleActive, sampleBundle]);

  const handleLoadFictionalSample = async () => {
    if (!import.meta.env.DEV || !isPreviewMode) return;
    const mod = await import('@/src/data/previewSampleDecision');
    setSampleBundle({
      summary: mod.PREVIEW_SAMPLE_DECISION_SUMMARY,
      awareness: mod.PREVIEW_SAMPLE_DECISION_AWARENESS,
      exposure: mod.PREVIEW_SAMPLE_EXPOSURE,
      voiceByLanguage: mod.PREVIEW_SAMPLE_VOICE_BY_LANGUAGE,
      history: mod.PREVIEW_SAMPLE_DECISION_HISTORY,
    });
  };

  const handleDecisionSaved = (savedRecord: DecisionRecord) => {
    setDecisions((prev) => [savedRecord, ...prev]);
    void loadHistoryData();
  };

  const handleRequestAudioLanguage = useCallback(
    async (lang: SupportedLanguage): Promise<BackendVoiceResponse | null> => {
      if (isSampleActive) return null;
      return fetchVoiceForLanguage(lang);
    },
    [fetchVoiceForLanguage, isSampleActive],
  );

  const canOpenVoiceCompanion =
    Object.keys(cachedMessagesByLanguage).length > 0 ||
    awareness.interventionRequired ||
    (!isPreviewMode && hasOriginalAnalyzePayload);

  const defaultDiaryDescription = summary.productName
    ? `Paused while evaluating: ${summary.productName}`
    : 'Paused during Decision Centre reflection.';

  return (
    <div className="mx-auto w-full max-w-[1040px] space-y-7">
      {/* Page Header */}
      <header className="space-y-4">
        {isSampleActive && (
          <div
            role="note"
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg border border-[#B85C7C]/50 bg-[#EED6DF]/40 px-4 py-3 font-body text-[13px] text-[#4E0E26]"
          >
            <p className="min-w-[240px] flex-1">
              <strong className="font-semibold">
                Fictional Sample — Preview Only.
              </strong>{' '}
              Placeholder product details, influence signals, and decision history for layout
              inspection. The calculator runs locally; saving to{' '}
              <code className="font-mono text-[12px]">POST /decisions/</code> is disabled.
            </p>
            <button
              type="button"
              onClick={() => {
                setSampleBundle(null);
                setIsPauseModalOpen(false);
              }}
              className="shrink-0 cursor-pointer font-body text-[12.5px] font-semibold text-[#681332] underline-offset-2 hover:underline"
            >
              Return to empty preview
            </button>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="font-body text-[12px] font-medium uppercase tracking-[0.1em] text-[#78656E]">
              Regret &amp; Opportunity-Cost Translator
            </p>
            <h1 className="font-editorial text-[2.15rem] font-medium leading-[1.1] tracking-[-0.015em] text-[#251C21] sm:text-[2.6rem]">
              {t.decisionCentre.heading}
            </h1>
            <p className="max-w-2xl font-body text-[15px] leading-relaxed text-[#5C4A52]">
              {t.decisionCentre.subtitle}
            </p>
          </div>

          {import.meta.env.DEV && isPreviewMode && !isSampleActive && (
            <button
              type="button"
              onClick={() => void handleLoadFictionalSample()}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#B85C7C]/50 bg-[#EED6DF]/35 px-4 font-body text-[13px] font-medium text-[#681332] transition-colors hover:bg-[#EED6DF]/60"
            >
              Preview Fictional Sample
            </button>
          )}
        </div>
      </header>

      {!effectiveHasInvestigation ? (
        <div className="space-y-7">
          <DecisionEmptyState
            title={t.decisionCentre.emptyStateTitle}
            description={t.decisionCentre.emptyStateDescription}
            ctaLabel={t.decisionCentre.goToInvestigationCta}
          />
          {!isPreviewMode && (
            <DecisionHistory
              items={historyItems}
              isLoading={isLoadingHistory}
              errorMessage={historyError}
              onRefresh={() => void loadHistoryData()}
            />
          )}
        </div>
      ) : (
        <div className="space-y-7">
          <InvestigationDecisionSummary summary={summary} />

          <InfluenceAwarenessCard
            awareness={awareness}
            onOpenPauseModal={() => setIsPauseModalOpen(true)}
            canOpenVoiceCompanion={canOpenVoiceCompanion}
          />

          <OpportunityCostCalculator prefillPrice={summary.advertisedPrice} />

          <ReflectionChecklist
            awareness={awareness}
            exposure={exposureEvidence}
            exposureLoading={isLoadingDiary && !isSampleActive}
          />

          <DecisionForm
            investigationId={isSampleActive ? null : summary.investigationId}
            onDecisionSaved={handleDecisionSaved}
          />

          <DecisionHistory
            items={historyItems}
            isLoading={isLoadingHistory && !isSampleActive}
            errorMessage={isSampleActive ? null : historyError}
            onRefresh={isSampleActive ? undefined : () => void loadHistoryData()}
            isPreviewSample={isSampleActive}
          />
        </div>
      )}

      {/* Required closing message */}
      <footer className="border-t border-[#E5D5DA] pt-6 text-center">
        <p className="font-editorial text-[1.1rem] tracking-[0.01em] text-[#681332]">
          {t.decisionCentre.closingMessage}
        </p>
      </footer>

      {/* Shared Pause & Reflect Modal (Continue Anyway never records a purchase) */}
      <PauseAndReflectModal
        isOpen={isPauseModalOpen}
        onClose={() => setIsPauseModalOpen(false)}
        cachedMessagesByLanguage={cachedMessagesByLanguage}
        audioLanguage={isSampleActive ? 'en' : audioLanguage}
        onSelectAudioLanguage={isSampleActive ? undefined : setAudioLanguage}
        onRequestAudioLanguage={isSampleActive ? undefined : handleRequestAudioLanguage}
        canRequestAudioLanguage={!isSampleActive && hasOriginalAnalyzePayload}
        isLoadingAudio={!isSampleActive && isFetchingVoiceLanguage}
        audioFetchError={isSampleActive ? null : voiceFetchError?.message ?? null}
        defaultDescription={defaultDiaryDescription}
        defaultSourceUrl={summary.productUrl ?? undefined}
      />
    </div>
  );
}
