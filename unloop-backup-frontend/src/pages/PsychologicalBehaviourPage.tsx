import {ArrowRight, Eye, FileSearch, Headphones, Scale, ScanSearch} from 'lucide-react';
import {useCallback, useEffect, useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {PauseAndReflectModal} from '@/src/components/investigation/report/PauseAndReflectModal';
import {InfluenceScoreGauge} from '@/src/components/persuasion/InfluenceScoreGauge';
import {MLTransparencyPanel} from '@/src/components/persuasion/MLTransparencyPanel';
import {PersuasionTechniqueGrid} from '@/src/components/persuasion/PersuasionTechniqueGrid';
import {TriggerHighlightedText} from '@/src/components/persuasion/TriggerHighlightedText';
import {APP_ROUTES} from '@/src/config/navigation';
import {useInvestigation} from '@/src/context/InvestigationContext';
import {useLanguage} from '@/src/context/LanguageContext';
import {usePreviewMode} from '@/src/context/PreviewModeContext';
import type {PersuasionKey, PsychologicalBehaviourViewModel} from '@/src/types/persuasion';
import {mapBackendToPersuasionViewModel} from '@/src/utils/persuasionViewModel';

/**
 * UNLOOP Psychological Behaviour Workspace Page.
 *
 * Showcases the backend hybrid persuasion engine directly from shared
 * InvestigationContext without rerunning POST /intelligence/analyze,
 * recalculating scores, or fabricating ML metrics.
 */
export function PsychologicalBehaviourPage() {
  const {locale, t} = useLanguage();
  const {isPreviewMode} = usePreviewMode();
  const {activeInvestigation, analysisResult} = useInvestigation();

  const [sampleModel, setSampleModel] = useState<PsychologicalBehaviourViewModel | null>(null);
  const [expandedKey, setExpandedKey] = useState<PersuasionKey | null>(null);
  const [isInterventionOpen, setIsInterventionOpen] = useState(false);

  useEffect(() => {
    document.title = t.psychologicalBehaviour.workspaceTitle;
  }, [t.psychologicalBehaviour.workspaceTitle]);

  const viewModel = useMemo<PsychologicalBehaviourViewModel>(() => {
    if (isPreviewMode && sampleModel) {
      return sampleModel;
    }
    if (isPreviewMode) {
      return mapBackendToPersuasionViewModel(null, null, locale);
    }
    return mapBackendToPersuasionViewModel(activeInvestigation, analysisResult, locale);
  }, [activeInvestigation, analysisResult, isPreviewMode, locale, sampleModel]);

  // Trigger Pause & Reflect strictly from backend intervention_required flag (never on fictional sample load).
  useEffect(() => {
    if (viewModel.hasAnalysisResult && !viewModel.isSample && viewModel.interventionRequired) {
      setIsInterventionOpen(true);
    }
  }, [viewModel.hasAnalysisResult, viewModel.interventionRequired, viewModel.isSample]);

  const handleLoadSample = async () => {
    if (!import.meta.env.DEV || !isPreviewMode) return;
    const mod = await import('@/src/data/previewSamplePersuasion');
    setSampleModel(mod.FICTIONAL_PREVIEW_PERSUASION);
    setExpandedKey('urgency');
  };

  const handleSelectTechnique = useCallback((key: PersuasionKey) => {
    setExpandedKey(key);
    const el = document.getElementById(`technique-card-${key}`);
    if (el) {
      const reduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({behavior: reduced ? 'auto' : 'smooth', block: 'center'});
    }
  }, []);

  const prefix = isPreviewMode ? '/preview' : '/app';
  const investigationPath = isPreviewMode ? '/preview/investigation' : APP_ROUTES.investigation;

  const metaItems = [
    viewModel.meta.productName ? {label: 'Product', value: viewModel.meta.productName} : null,
    viewModel.meta.sourceType ? {label: 'Source', value: viewModel.meta.sourceType} : null,
    viewModel.meta.investigationId !== null
      ? {label: t.investigation.notices.recordIdLabel, value: `#${viewModel.meta.investigationId}`}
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
            <strong className="font-semibold">Fictional Sample Analysis — Preview Only.</strong>{' '}
            Placeholder persuasion output for layout inspection only; never stored in shared state
            or submitted to the backend.
          </div>
        )}

        <div>
          <h1 className="font-editorial text-[2rem] sm:text-[2.5rem] font-medium leading-[1.15] tracking-[-0.015em] text-[#251C21]">
            {t.psychologicalBehaviour.heading}
          </h1>
          <p className="mt-2 font-body text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#78656E]">
            {t.psychologicalBehaviour.subtitle}
          </p>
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
            <ScanSearch className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-5 font-editorial text-[1.75rem] font-medium text-[#251C21]">
            {t.psychologicalBehaviour.emptyStateTitle}
          </h2>
          <p className="mx-auto mt-2.5 max-w-[520px] font-body text-[14.5px] leading-relaxed text-[#78656E]">
            {t.psychologicalBehaviour.emptyStateDescription}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={investigationPath}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#681332] px-5 py-2.5 font-body text-[14px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
            >
              <span>{t.psychologicalBehaviour.startInvestigationCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            {import.meta.env.DEV && isPreviewMode && (
              <button
                type="button"
                onClick={() => void handleLoadSample()}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#B85C7C]/45 bg-[#EED6DF]/30 px-4 py-2.5 font-body text-[13.5px] font-medium text-[#4E0E26] hover:border-[#681332]"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Preview Fictional Persuasion Sample</span>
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
                  setExpandedKey(null);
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
                {t.psychologicalBehaviour.analysisPendingTitle}
              </p>
              <p className="mt-1">{t.psychologicalBehaviour.analysisPendingDescription}</p>
            </div>
          )}

          <InfluenceScoreGauge
            score={viewModel.influenceScore}
            level={viewModel.influenceLevel}
            interventionRequired={viewModel.interventionRequired}
            evaluationStatus={viewModel.evaluationStatus}
            onOpenIntervention={() => setIsInterventionOpen(true)}
          />

          <TriggerHighlightedText
            advertisementText={viewModel.advertisementText}
            triggers={viewModel.allTriggers}
            onSelectTechnique={handleSelectTechnique}
          />

          <PersuasionTechniqueGrid
            techniques={viewModel.techniques}
            expandedKey={expandedKey}
            onToggleKey={(key) => setExpandedKey((prev) => (prev === key ? null : key))}
            priceAnchor={viewModel.priceAnchor}
          />

          <MLTransparencyPanel evaluationReport={viewModel.evaluationReport} />

          {/* Next Actions */}
          <section
            aria-labelledby="persuasion-next-actions-heading"
            className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6"
          >
            <h2
              id="persuasion-next-actions-heading"
              className="font-editorial text-[1.35rem] font-medium text-[#251C21]"
            >
              {t.psychologicalBehaviour.nextActions.heading}
            </h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to={`${prefix}/evidence-lookup`}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-4 py-2 font-body text-[13.5px] font-medium text-[#251C21] transition-colors hover:border-[#681332]/40 hover:text-[#681332]"
              >
                <FileSearch className="h-4 w-4" aria-hidden="true" />
                <span>{t.psychologicalBehaviour.nextActions.exploreEvidence}</span>
              </Link>
              <Link
                to={`${prefix}/emotional-appeal`}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-4 py-2 font-body text-[13.5px] font-medium text-[#251C21] transition-colors hover:border-[#681332]/40 hover:text-[#681332]"
              >
                <Headphones className="h-4 w-4" aria-hidden="true" />
                <span>{t.psychologicalBehaviour.nextActions.listenCompanion}</span>
              </Link>
              <Link
                to={`${prefix}/decision-centre`}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-4 py-2 font-body text-[13.5px] font-medium text-[#251C21] transition-colors hover:border-[#681332]/40 hover:text-[#681332]"
              >
                <Scale className="h-4 w-4" aria-hidden="true" />
                <span>{t.psychologicalBehaviour.nextActions.evaluateDecision}</span>
              </Link>
            </div>
          </section>
        </div>
      )}

      <PauseAndReflectModal
        isOpen={isInterventionOpen}
        onClose={() => setIsInterventionOpen(false)}
        voiceMessage={viewModel.voiceMessage}
        defaultDescription={viewModel.advertisementText ?? ''}
      />
    </div>
  );
}
