import {useEffect, useMemo, useState} from 'react';
import {AdvertisementBatchInput} from '@/src/components/network/AdvertisementBatchInput';
import {ClaimGroupDetails} from '@/src/components/network/ClaimGroupDetails';
import {ClaimHerdRadar} from '@/src/components/network/ClaimHerdRadar';
import {ClaimHerdSummary} from '@/src/components/network/ClaimHerdSummary';
import {NetworkEmptyState} from '@/src/components/network/NetworkEmptyState';
import {PrivacyProtectionPanel} from '@/src/components/network/PrivacyProtectionPanel';
import {TrackingConnections} from '@/src/components/network/TrackingConnections';
import {useInvestigation} from '@/src/context/InvestigationContext';
import {useLanguage} from '@/src/context/LanguageContext';
import {usePreviewMode} from '@/src/context/PreviewModeContext';
import type {
  ClaimHerdBatchRecord,
  InfluenceNetworkViewModel,
} from '@/src/types/influenceNetwork';
import {mapBackendToInfluenceNetworkViewModel} from '@/src/utils/influenceNetworkViewModel';

/**
 * UNLOOP Influence Network & Privacy-Preserving Claim Herd Radar Page.
 *
 * Consumes `claim_herd_analysis` from shared InvestigationContext verbatim,
 * submits `claim_herd_records` exclusively via existing POST /intelligence/analyze,
 * and never invents advertiser identities, cross-group links, or secret-based hashing.
 */
export function InfluenceNetworkPage() {
  const {t} = useLanguage();
  const {isPreviewMode} = usePreviewMode();
  const {
    activeInvestigation,
    analysisResult,
    hasOriginalAnalyzePayload,
    submittedClaimHerdRecords,
    isUpdatingClaimHerd,
    claimHerdError,
    runClaimHerdBatchAnalysis,
  } = useInvestigation();

  const [sampleModel, setSampleModel] = useState<InfluenceNetworkViewModel | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [draftBatchRecords, setDraftBatchRecords] = useState<ClaimHerdBatchRecord[]>(
    () => submittedClaimHerdRecords,
  );

  useEffect(() => {
    document.title = t.influenceNetwork.workspaceTitle;
  }, [t.influenceNetwork.workspaceTitle]);

  useEffect(() => {
    if (submittedClaimHerdRecords.length > 0) {
      setDraftBatchRecords(submittedClaimHerdRecords);
    }
  }, [submittedClaimHerdRecords]);

  const viewModel = useMemo<InfluenceNetworkViewModel>(() => {
    if (isPreviewMode && sampleModel) {
      return sampleModel;
    }
    if (isPreviewMode) {
      return mapBackendToInfluenceNetworkViewModel(null, null);
    }
    return mapBackendToInfluenceNetworkViewModel(activeInvestigation, analysisResult);
  }, [activeInvestigation, analysisResult, isPreviewMode, sampleModel]);

  const effectiveSelectedGroupId = useMemo(() => {
    if (
      selectedGroupId &&
      viewModel.claimGroups.some((group) => group.id === selectedGroupId)
    ) {
      return selectedGroupId;
    }
    return viewModel.claimGroups[0]?.id ?? null;
  }, [selectedGroupId, viewModel.claimGroups]);

  const selectedGroup = useMemo(
    () => viewModel.claimGroups.find((group) => group.id === effectiveSelectedGroupId) ?? null,
    [effectiveSelectedGroupId, viewModel.claimGroups],
  );

  const handleLoadFictionalSample = async () => {
    if (!import.meta.env.DEV || !isPreviewMode) return;
    const mod = await import('@/src/data/previewSampleNetwork');
    setSampleModel(mod.FICTIONAL_PREVIEW_NETWORK);
    setSelectedGroupId(mod.FICTIONAL_PREVIEW_NETWORK.claimGroups[0]?.id ?? null);
  };

  const handleSubmitBatch = async (records: ClaimHerdBatchRecord[]) => {
    if (isPreviewMode) return;
    await runClaimHerdBatchAnalysis(records);
  };

  const metaItems = [
    viewModel.productName ? {label: 'Product', value: viewModel.productName} : null,
    viewModel.investigationId !== null
      ? {label: t.investigation.notices.recordIdLabel, value: `#${viewModel.investigationId}`}
      : null,
    {label: t.influenceNetwork.scopeLabel, value: viewModel.scope},
  ].filter((item): item is {label: string; value: string} => item !== null);

  return (
    <div className="mx-auto w-full max-w-[1040px] space-y-7">
      {/* Page Header */}
      <header className="space-y-4">
        {viewModel.isSample && (
          <div
            role="note"
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg border border-[#B85C7C]/50 bg-[#EED6DF]/40 px-4 py-3 font-body text-[13px] text-[#4E0E26]"
          >
            <p className="flex-1 min-w-[240px]">
              <strong className="font-semibold">
                Fictional Aggregate Sample — Preview Only.
              </strong>{' '}
              Clearly labelled placeholder aggregate counts and synthetic HMAC-shaped digests for
              layout inspection only. Never stored in shared state or presented as real analysis.
            </p>
            <button
              type="button"
              onClick={() => {
                setSampleModel(null);
                setSelectedGroupId(null);
              }}
              className="cursor-pointer font-semibold text-[#681332] hover:underline whitespace-nowrap"
            >
              Clear fictional preview
            </button>
          </div>
        )}

        <div>
          <h1 className="font-editorial text-[2rem] sm:text-[2.5rem] font-medium leading-[1.15] tracking-[-0.015em] text-[#251C21]">
            {t.influenceNetwork.heading}
          </h1>
          <p className="mt-2 font-body text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#78656E]">
            {t.influenceNetwork.subtitle}
          </p>
        </div>

        <dl className="flex flex-wrap gap-x-6 gap-y-2 border-t border-b border-[#E5D5DA] py-3 font-body text-[13px]">
          {metaItems.map((item) => (
            <div key={item.label} className="flex items-baseline gap-1.5 min-w-0">
              <dt className="text-[#78656E]">{item.label}:</dt>
              <dd className="font-medium text-[#251C21] break-words">{item.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* Main Content */}
      {!viewModel.hasClaimHerdData ? (
        <div className="space-y-7">
          {viewModel.hasActiveInvestigation && !viewModel.hasAnalysisResult && (
            <div
              role="status"
              className="rounded-xl border border-[#E5D5DA] bg-[#EED6DF]/25 px-5 py-4 font-body text-[13.5px] leading-relaxed text-[#5C4A52]"
            >
              <p className="font-semibold text-[#251C21]">
                {t.influenceNetwork.analysisPendingTitle}
              </p>
              <p className="mt-1">{t.influenceNetwork.analysisPendingDescription}</p>
            </div>
          )}

          <NetworkEmptyState
            onLoadSample={
              import.meta.env.DEV && isPreviewMode ? () => void handleLoadFictionalSample() : undefined
            }
          />
        </div>
      ) : (
        <div className="space-y-7">
          <ClaimHerdSummary
            summary={viewModel.summary}
            hasClaimHerdData={viewModel.hasClaimHerdData}
          />

          <ClaimHerdRadar
            groups={viewModel.claimGroups}
            selectedGroupId={effectiveSelectedGroupId}
            onSelectGroup={setSelectedGroupId}
          />

          <ClaimGroupDetails group={selectedGroup} />
        </div>
      )}

      {/* Multiple Advertisement Batch Submission */}
      <AdvertisementBatchInput
        records={draftBatchRecords}
        onChangeRecords={setDraftBatchRecords}
        onSubmitBatch={handleSubmitBatch}
        canSubmitToBackend={hasOriginalAnalyzePayload && !isPreviewMode}
        isSubmitting={isUpdatingClaimHerd}
        submitError={claimHerdError?.message ?? null}
        isPreviewMode={isPreviewMode}
      />

      {/* Privacy Protection Panel */}
      <PrivacyProtectionPanel
        recordsExcluded={viewModel.summary.recordsExcluded}
        excludedRecords={viewModel.excludedRecords}
        excludedCategoryCounts={viewModel.excludedCategoryCounts}
      />

      {/* Separate Referral & Tracking Connections */}
      <TrackingConnections tracking={viewModel.trackingEvidence} />

      {/* Scope and Limitations Footer */}
      <footer className="space-y-2 rounded-xl border border-[#E5D5DA] bg-[#F8F4EE] px-5 py-5 font-body text-[12.5px] leading-relaxed text-[#5C4A52]">
        <p>
          <strong className="font-semibold text-[#251C21]">
            {t.influenceNetwork.scopeLabel}:
          </strong>{' '}
          “{viewModel.scope}”
        </p>
        <p>{t.influenceNetwork.scopeLimitation}</p>
        <p className="font-medium text-[#251C21]">
          {t.influenceNetwork.repeatedClaimsDisclaimer}
        </p>
      </footer>
    </div>
  );
}
