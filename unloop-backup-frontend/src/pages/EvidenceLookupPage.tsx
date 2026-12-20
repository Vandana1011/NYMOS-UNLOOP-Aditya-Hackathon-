import {useEffect, useMemo, useState} from 'react';
import {ActiveInvestigationHeader} from '@/src/components/evidence/ActiveInvestigationHeader';
import {ClaimEvidenceCard} from '@/src/components/evidence/ClaimEvidenceCard';
import {ClaimVerificationSummary} from '@/src/components/evidence/ClaimVerificationSummary';
import {EvidenceEmptyState} from '@/src/components/evidence/EvidenceEmptyState';
import {EvidenceFilters} from '@/src/components/evidence/EvidenceFilters';
import {MissingEvidencePanel} from '@/src/components/evidence/MissingEvidencePanel';
import {ProductIdentityComparison} from '@/src/components/evidence/ProductIdentityComparison';
import {RegulatoryEvidenceCard} from '@/src/components/evidence/RegulatoryEvidenceCard';
import {useInvestigation} from '@/src/context/InvestigationContext';
import {useLanguage} from '@/src/context/LanguageContext';
import {usePreviewMode} from '@/src/context/PreviewModeContext';
import type {
  EvidenceFilterState,
  EvidenceLookupViewModel,
  EvidenceReferenceItem,
} from '@/src/types/evidence';
import {mapBackendToEvidenceViewModel} from '@/src/utils/evidenceViewModel';

const DEFAULT_FILTERS: EvidenceFilterState = {
  searchQuery: '',
  claimStatus: 'all',
  authority: 'all',
  category: 'all',
  availability: 'all',
};

function matchesEvidenceFilter(
  item: EvidenceReferenceItem,
  filters: EvidenceFilterState,
): boolean {
  if (filters.authority !== 'all' && (item.authority ?? '') !== filters.authority) {
    return false;
  }
  if (filters.category !== 'all' && (item.productCategory ?? '') !== filters.category) {
    return false;
  }
  if (filters.availability === 'full_metadata' && item.isMetadataUnavailable) {
    return false;
  }
  if (filters.availability === 'ids_only' && !item.isMetadataUnavailable) {
    return false;
  }
  if (filters.availability === 'missing_source' && item.url) {
    return false;
  }
  const q = filters.searchQuery.trim().toLowerCase();
  if (!q) return true;
  return [item.title, item.authority, item.passage, item.evidenceId, item.verificationStatus]
    .filter(Boolean)
    .some((field) => String(field).toLowerCase().includes(q));
}

/**
 * UNLOOP Evidence Lookup Workspace Page.
 *
 * Consumes existing `InvestigationContext` verbatim without automatically
 * rerunning POST /intelligence/analyze and without inventing new API routes.
 */
export function EvidenceLookupPage() {
  const {t} = useLanguage();
  const {isPreviewMode} = usePreviewMode();
  const {activeInvestigation, analysisResult} = useInvestigation();

  const [filters, setFilters] = useState<EvidenceFilterState>(DEFAULT_FILTERS);
  const [sampleModel, setSampleModel] = useState<EvidenceLookupViewModel | null>(null);

  useEffect(() => {
    document.title = t.evidenceLookup.workspaceTitle;
  }, [t.evidenceLookup.workspaceTitle]);

  const viewModel = useMemo<EvidenceLookupViewModel>(() => {
    if (isPreviewMode && sampleModel) {
      return sampleModel;
    }
    if (isPreviewMode) {
      return mapBackendToEvidenceViewModel(null, null);
    }
    return mapBackendToEvidenceViewModel(activeInvestigation, analysisResult);
  }, [activeInvestigation, analysisResult, isPreviewMode, sampleModel]);

  const handleLoadFictionalSample = async () => {
    if (!import.meta.env.DEV || !isPreviewMode) return;
    const mod = await import('@/src/data/previewSampleEvidence');
    setSampleModel(mod.FICTIONAL_PREVIEW_EVIDENCE);
  };

  const allEvidenceForOptions = useMemo(
    () => [
      ...viewModel.evidenceItems,
      ...viewModel.extractedEvidenceItems,
      ...viewModel.productIdentity.regulatoryEvidence,
    ],
    [
      viewModel.evidenceItems,
      viewModel.extractedEvidenceItems,
      viewModel.productIdentity.regulatoryEvidence,
    ],
  );

  const authorities = useMemo(
    () =>
      Array.from(
        new Set(allEvidenceForOptions.map((item) => item.authority).filter((a): a is string => Boolean(a))),
      ).sort(),
    [allEvidenceForOptions],
  );

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          [
            viewModel.meta.category,
            ...allEvidenceForOptions.map((item) => item.productCategory),
          ].filter((c): c is string => Boolean(c)),
        ),
      ).sort(),
    [allEvidenceForOptions, viewModel.meta.category],
  );

  const filteredClaims = useMemo(() => {
    const q = filters.searchQuery.trim().toLowerCase();
    return viewModel.claims.filter((claim) => {
      if (filters.claimStatus !== 'all' && claim.bucket !== filters.claimStatus) {
        return false;
      }
      if (!q) return true;
      return [
        claim.claimText,
        claim.claimType,
        claim.claimStatus,
        claim.explanation,
        claim.reasonCode,
        claim.reasonLabel,
        ...claim.supportingEvidenceRefs,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q));
    });
  }, [filters.claimStatus, filters.searchQuery, viewModel.claims]);

  const filteredRegulatory = useMemo(
    () => viewModel.evidenceItems.filter((item) => matchesEvidenceFilter(item, filters)),
    [filters, viewModel.evidenceItems],
  );

  const filteredIdOnly = useMemo(() => {
    if (filters.availability === 'full_metadata') return [];
    const q = filters.searchQuery.trim().toLowerCase();
    return viewModel.idOnlyReferences.filter((id) => !q || id.toLowerCase().includes(q));
  }, [filters.availability, filters.searchQuery, viewModel.idOnlyReferences]);

  const filteredExtracted = useMemo(
    () => viewModel.extractedEvidenceItems.filter((item) => matchesEvidenceFilter(item, filters)),
    [filters, viewModel.extractedEvidenceItems],
  );

  const missingItems = useMemo(
    () =>
      Array.from(
        new Set([
          ...viewModel.claims.flatMap((c) => c.missingInformation),
          ...viewModel.productIdentity.missingInformation,
        ]),
      ),
    [viewModel.claims, viewModel.productIdentity.missingInformation],
  );

  return (
    <div className="mx-auto w-full max-w-[920px] space-y-7">
      <ActiveInvestigationHeader meta={viewModel.meta} isSample={viewModel.isSample} />

      {!viewModel.hasActiveInvestigation ? (
        <EvidenceEmptyState
          onLoadSample={import.meta.env.DEV && isPreviewMode ? () => void handleLoadFictionalSample() : undefined}
        />
      ) : (
        <div className="space-y-7">
          {isPreviewMode && sampleModel && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSampleModel(null);
                  setFilters(DEFAULT_FILTERS);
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
                {t.evidenceLookup.analysisPendingTitle}
              </p>
              <p className="mt-1">{t.evidenceLookup.analysisPendingDescription}</p>
            </div>
          )}

          {/* Claim Verification Overview (3 summary cards) */}
          <ClaimVerificationSummary
            supported={viewModel.summaryCounts.supported}
            needsVerification={viewModel.summaryCounts.needsVerification}
            likelyMisleading={viewModel.summaryCounts.likelyMisleading}
            hasAnalysis={viewModel.hasAnalysisResult}
          />

          {/* Local Search & Filters */}
          {viewModel.hasAnalysisResult && (
            <EvidenceFilters
              filters={filters}
              authorities={authorities}
              categories={categories}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />
          )}

          {/* Detailed Claim Evidence Cards */}
          <section aria-labelledby="claims-evidence-heading" className="space-y-4">
            <h2
              id="claims-evidence-heading"
              className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
            >
              {t.evidenceLookup.sections.claimsHeading}
            </h2>

            {filteredClaims.length > 0 ? (
              <div className="space-y-4">
                {filteredClaims.map((claim) => (
                  <ClaimEvidenceCard key={claim.id} claim={claim} />
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] px-5 py-6 font-body text-[14px] text-[#78656E] italic">
                {viewModel.claims.length > 0
                  ? t.evidenceLookup.filters.noMatchingResults
                  : viewModel.hasAnalysisResult
                    ? t.evidenceLookup.noEvidenceGuidance
                    : t.evidenceLookup.sourceUnavailableGuidance}
              </p>
            )}
          </section>

          {/* Regulatory Evidence Library */}
          <section aria-labelledby="regulatory-library-heading" className="space-y-4">
            <div>
              <h2
                id="regulatory-library-heading"
                className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
              >
                {t.evidenceLookup.sections.regulatoryHeading}
              </h2>
              <p className="mt-1 font-body text-[13px] leading-relaxed text-[#78656E]">
                {t.evidenceLookup.semanticSimilarityNote}
              </p>
            </div>

            {viewModel.evidenceLibraryState === 'source_unavailable' && (
              <div className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] px-5 py-5 font-body text-[14px] text-[#5C4A52] italic">
                {t.evidenceLookup.sourceUnavailableGuidance}
              </div>
            )}

            {viewModel.evidenceLibraryState === 'no_evidence_found' && (
              <div className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] px-5 py-5 font-body text-[14px] text-[#5C4A52]">
                {t.evidenceLookup.noEvidenceGuidance}
              </div>
            )}

            {(filteredRegulatory.length > 0 || filteredIdOnly.length > 0) && (
              <div className="space-y-3.5">
                {filteredRegulatory.map((item) => (
                  <RegulatoryEvidenceCard key={item.id} item={item} />
                ))}

                {filteredIdOnly.length > 0 && (
                  <div className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 space-y-2.5">
                    <p className="font-body text-[13px] leading-relaxed text-[#5C4A52]">
                      {t.evidenceLookup.idsOnlyNotice}
                    </p>
                    <ul className="list-disc space-y-1 pl-5 font-mono text-[12.5px] text-[#251C21]">
                      {filteredIdOnly.map((refId) => (
                        <li key={refId}>{refId}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {(viewModel.evidenceLibraryState === 'available' ||
              viewModel.evidenceLibraryState === 'ids_only') &&
              filteredRegulatory.length === 0 &&
              filteredIdOnly.length === 0 && (
                <p className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] px-5 py-5 font-body text-[14px] text-[#78656E] italic">
                  {t.evidenceLookup.filters.noMatchingResults}
                </p>
              )}
          </section>

          {/* Extracted Product Evidence (when returned separately) */}
          {viewModel.extractedEvidenceItems.length > 0 && (
            <section aria-labelledby="extracted-evidence-heading" className="space-y-4">
              <h2
                id="extracted-evidence-heading"
                className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
              >
                {t.evidenceLookup.sections.extractedHeading}
              </h2>
              {filteredExtracted.length > 0 ? (
                <div className="space-y-3.5">
                  {filteredExtracted.map((item) => (
                    <RegulatoryEvidenceCard key={item.id} item={item} />
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] px-5 py-5 font-body text-[14px] text-[#78656E] italic">
                  {t.evidenceLookup.filters.noMatchingResults}
                </p>
              )}
            </section>
          )}

          {/* Product Identity Investigation */}
          <ProductIdentityComparison identity={viewModel.productIdentity} />

          {/* Add Additional Evidence */}
          <MissingEvidencePanel missingItems={missingItems} />
        </div>
      )}

      {/* Persistent disclaimer */}
      <footer className="rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-5 py-4 font-body text-[12.5px] leading-relaxed text-[#5C4A52]">
        {t.evidenceLookup.disclaimer}
      </footer>
    </div>
  );
}
