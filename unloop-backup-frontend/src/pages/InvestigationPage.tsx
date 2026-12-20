import {CheckCircle2, Eye, FileSpreadsheet} from 'lucide-react';
import {type FormEvent, useCallback, useEffect, useRef, useState} from 'react';
import {ExtractedInfoPanel} from '@/src/components/investigation/ExtractedInfoPanel';
import {InvestigationErrorState} from '@/src/components/investigation/InvestigationErrorState';
import {InvestigationInputTabs} from '@/src/components/investigation/InvestigationInputTabs';
import {InvestigationLoadingState} from '@/src/components/investigation/InvestigationLoadingState';
import {InvestigationOptionsPanel} from '@/src/components/investigation/InvestigationOptionsPanel';
import {InvestigationSubmitButton} from '@/src/components/investigation/InvestigationSubmitButton';
import {PackagingEvidenceUpload} from '@/src/components/investigation/PackagingEvidenceUpload';
import {InvestigationReport} from '@/src/components/investigation/report/InvestigationReport';
import {ScreenshotInput} from '@/src/components/investigation/ScreenshotInput';
import {TextInput} from '@/src/components/investigation/TextInput';
import {URLInput} from '@/src/components/investigation/URLInput';
import {useInvestigation} from '@/src/context/InvestigationContext';
import {useLanguage} from '@/src/context/LanguageContext';
import {usePreviewMode} from '@/src/context/PreviewModeContext';
import {
  isApiClientError,
  isApiConfigured,
  isValidHttpUrl,
} from '@/src/services/apiClient';
import {
  buildManualTextExtraction,
  createEmptyExtractedInfo,
  unconfiguredExtractionAdapter,
} from '@/src/services/extractionAdapter';
import {createInvestigation} from '@/src/services/investigationService';
import type {CreateInvestigationRequest} from '@/src/types/api.types';
import type {
  ExtractedInvestigationInfo,
  InvestigationInputMode,
  InvestigationPhase,
  PackagingEvidenceState,
  UnifiedInvestigationReportModel,
  ValidatedImageAsset,
} from '@/src/types/investigation';
import {revokeImageAsset} from '@/src/utils/fileValidation';
import {
  buildEmptyReportModel,
  mapBackendResponseToReport,
} from '@/src/utils/reportViewModel';

const MAX_PRODUCT_NAME_LENGTH = 255;

type FeedbackBanner =
  | {kind: 'none'}
  | {
      kind: 'error';
      title: string;
      message: string;
      detail?: string;
      showSwitchToText?: boolean;
      canRetry?: boolean;
    }
  | {
      kind: 'info';
      title: string;
      message: string;
    };

/**
 * Scan-first UNLOOP Investigation page.
 *
 * Flow:
 * 1. Input phase: ONLY URL/Screenshot/Text tabs, active field, optional packaging uploads,
 *    and the prominent Scan & Extract button.
 * 2. Review phase: Editable Extracted Information panel (with provenance labels & missing
 *    fields marked Unavailable) + Investigation Options + Continue Investigation button.
 * 3. Report phase: Unified 8-section Investigation Report populated strictly from real
 *    backend responses (or explicit empty/sample states inside dev-only preview mode).
 */
export function InvestigationPage() {
  const {locale, t} = useLanguage();
  const {isPreviewMode} = usePreviewMode();
  const {
    activeInvestigation,
    analysisResult,
    setActiveInvestigationRecord,
    clearInvestigation,
  } = useInvestigation();

  const [phase, setPhase] = useState<InvestigationPhase>(() =>
    analysisResult && !isPreviewMode ? 'report' : 'input',
  );
  const [activeMode, setActiveMode] = useState<InvestigationInputMode>('url');

  // Scan-first draft inputs preserved across tab switches.
  const [urlValue, setUrlValue] = useState('');
  const [screenshotAsset, setScreenshotAsset] = useState<ValidatedImageAsset | null>(null);
  const [textClaimValue, setTextClaimValue] = useState('');
  const [packaging, setPackaging] = useState<PackagingEvidenceState>({front: null, back: null});

  // Post-scan extracted information & options.
  const [extracted, setExtracted] = useState<ExtractedInvestigationInfo>(() =>
    createEmptyExtractedInfo('text'),
  );
  const [includeRegulatoryEvidence, setIncludeRegulatoryEvidence] = useState(false);

  // Report state (never stores sample reports inside InvestigationContext).
  const [reportModel, setReportModel] = useState<UnifiedInvestigationReportModel | null>(() =>
    analysisResult && !isPreviewMode
      ? mapBackendResponseToReport(activeInvestigation, analysisResult, undefined, locale)
      : null,
  );

  // Field validation & feedback.
  const [urlError, setUrlError] = useState<string | undefined>();
  const [screenshotError, setScreenshotError] = useState<string | undefined>();
  const [textError, setTextError] = useState<string | undefined>();
  const [feedback, setFeedback] = useState<FeedbackBanner>({kind: 'none'});

  const controllerRef = useRef<AbortController | null>(null);
  const assetsRef = useRef({screenshotAsset, packaging});
  assetsRef.current = {screenshotAsset, packaging};

  useEffect(() => {
    document.title = t.investigation.workspaceTitle;
  }, [t.investigation.workspaceTitle]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
      revokeImageAsset(assetsRef.current.screenshotAsset);
      revokeImageAsset(assetsRef.current.packaging.front);
      revokeImageAsset(assetsRef.current.packaging.back);
    };
  }, []);

  const handleModeChange = useCallback((nextMode: InvestigationInputMode) => {
    setActiveMode(nextMode);
    setUrlError(undefined);
    setScreenshotError(undefined);
    setTextError(undefined);
    setFeedback({kind: 'none'});
  }, []);

  const handleScreenshotSelect = useCallback((nextAsset: ValidatedImageAsset) => {
    setScreenshotAsset((prev) => {
      if (prev && prev.previewUrl !== nextAsset.previewUrl) {
        revokeImageAsset(prev);
      }
      return nextAsset;
    });
    setScreenshotError(undefined);
    setFeedback({kind: 'none'});
  }, []);

  const handleScreenshotRemove = useCallback(() => {
    setScreenshotAsset((prev) => {
      revokeImageAsset(prev);
      return null;
    });
    setScreenshotError(undefined);
  }, []);

  const handlePackagingChange = useCallback(
    (side: 'front' | 'back', nextAsset: ValidatedImageAsset | null) => {
      setPackaging((prev) => {
        const previous = prev[side];
        if (previous && previous.previewUrl !== nextAsset?.previewUrl) {
          revokeImageAsset(previous);
        }
        return {...prev, [side]: nextAsset};
      });
    },
    [],
  );

  const handleUpdateExtractedField = useCallback(
    <K extends keyof ExtractedInvestigationInfo>(field: K, value: string) => {
      if (field === 'sourceType') return;
      setExtracted((prev) => ({
        ...prev,
        [field]: {
          value,
          provenance: value.trim().length > 0 ? 'user_entered' : 'unavailable',
        },
      }));
    },
    [],
  );

  const handleCancelActiveRequest = useCallback(() => {
    if (controllerRef.current) {
      controllerRef.current.abort();
      controllerRef.current = null;
    }
    setPhase('review');
    setFeedback({
      kind: 'error',
      title: t.errors.aborted,
      message: t.errors.aborted,
    });
  }, [t.errors.aborted]);

  /**
   * Step 1: Scan & Extract.
   * - Text mode populates the editable Extracted Information panel honestly with user-entered claim text.
   * - URL / Screenshot modes call the modular extractionAdapter boundary and report unavailable
   *   until Anjana's backend extraction adapter is connected (never inventing OCR results).
   */
  const handleScanAndExtract = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setUrlError(undefined);
      setScreenshotError(undefined);
      setTextError(undefined);
      setFeedback({kind: 'none'});

      if (activeMode === 'url') {
        const trimmedUrl = urlValue.trim();
        if (!trimmedUrl) {
          setUrlError(t.investigation.validation.urlRequired);
          return;
        }
        if (!isValidHttpUrl(trimmedUrl)) {
          setUrlError(t.investigation.validation.invalidUrl);
          return;
        }

        const result = await unconfiguredExtractionAdapter.extractFromUrl(trimmedUrl, packaging);
        if (!result.ok) {
          setFeedback({
            kind: 'error',
            title: 'URL extraction adapter not connected',
            message: result.error.message,
            showSwitchToText: true,
          });
          return;
        }
        setExtracted(result.extracted);
        setPhase('review');
        return;
      }

      if (activeMode === 'screenshot') {
        if (!screenshotAsset) {
          setScreenshotError(t.investigation.validation.screenshotRequired);
          return;
        }

        const result = await unconfiguredExtractionAdapter.extractFromScreenshot(
          screenshotAsset,
          packaging,
        );
        if (!result.ok) {
          setFeedback({
            kind: 'error',
            title: 'Screenshot OCR adapter not connected',
            message: result.error.message,
            showSwitchToText: true,
          });
          return;
        }
        setExtracted(result.extracted);
        setPhase('review');
        return;
      }

      // Manual Text fallback — honest extraction keeping unprovided fields Unavailable.
      const trimmedText = textClaimValue.trim();
      if (!trimmedText) {
        setTextError(t.investigation.validation.claimRequired);
        return;
      }

      setExtracted(buildManualTextExtraction(trimmedText));
      setPhase('review');
    },
    [activeMode, packaging, screenshotAsset, t, textClaimValue, urlValue],
  );

  /**
   * Step 2: Continue Investigation.
   * Submits confirmed extracted details to POST /investigations/ when backend is connected,
   * stores the returned investigation_id in InvestigationContext, and renders the unified
   * report without guessing unconfirmed ProductContext fields or fabricating AI scores.
   */
  const executeContinueInvestigation = useCallback(async () => {
    setFeedback({kind: 'none'});

    if (isPreviewMode) {
      setFeedback({
        kind: 'error',
        title: 'Development Preview — Backend Not Connected.',
        message:
          'Live investigation and save operations are disabled in preview mode. Use the preview inspection controls below to examine empty or fictional sample report layouts.',
      });
      return;
    }

    const claimText = extracted.claimText.value.trim();
    if (!claimText) {
      setFeedback({
        kind: 'error',
        title: 'Claim text required',
        message: t.investigation.validation.claimRequired,
      });
      return;
    }

    const productName = extracted.productName.value.trim();
    if (productName.length > MAX_PRODUCT_NAME_LENGTH) {
      setFeedback({
        kind: 'error',
        title: 'Product name too long',
        message: t.investigation.validation.productNameTooLong,
      });
      return;
    }

    const productUrl = extracted.sourceUrl.value.trim();
    if (productUrl && !isValidHttpUrl(productUrl)) {
      setFeedback({
        kind: 'error',
        title: 'Invalid URL',
        message: t.investigation.validation.invalidUrl,
      });
      return;
    }

    if (!isApiConfigured()) {
      setFeedback({
        kind: 'error',
        title: t.investigation.notices.backendNotConnectedTitle,
        message: t.investigation.notices.backendNotConnectedDescription,
        detail: t.investigation.notices.noAnalysisGeneratedNote,
      });
      return;
    }

    const payload: CreateInvestigationRequest = {
      claim_text: claimText,
      ...(productName ? {product_name: productName} : {}),
      ...(productUrl ? {product_url: productUrl} : {}),
    };

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setPhase('analyzing');

    try {
      const record = await createInvestigation(payload, controller.signal);
      setActiveInvestigationRecord(record);

      const report = buildEmptyReportModel(extracted, record);
      setReportModel(report);
      setPhase('report');
      setFeedback({
        kind: 'info',
        title: t.investigation.notices.recordCreatedTitle,
        message: `Investigation #${record.investigation_id} was saved on the FastAPI backend. Automated multi-engine scoring via POST /intelligence/analyze will run once the backend ProductContext OpenAPI schema is confirmed.`,
      });
    } catch (error) {
      setPhase('review');
      if (isApiClientError(error)) {
        if (error.code === 'ABORTED') return;
        const message =
          error.code === 'NETWORK_TIMEOUT'
            ? t.errors.timeout
            : error.code === 'RATE_LIMITED'
              ? t.errors.rateLimited
              : error.code === 'NETWORK_ERROR'
                ? t.errors.networkError
                : error.code === 'SERVER_ERROR'
                  ? t.errors.serverError
                  : error.message;

        setFeedback({
          kind: 'error',
          title: t.common.brandName,
          message,
          detail: error.detail,
          canRetry: error.code !== 'VALIDATION_ERROR' && error.code !== 'UNAUTHORIZED',
        });
      } else {
        setFeedback({
          kind: 'error',
          title: t.common.brandName,
          message: t.errors.unknownError,
          canRetry: true,
        });
      }
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
    }
  }, [extracted, isPreviewMode, setActiveInvestigationRecord, t]);

  const handleStartNew = useCallback(() => {
    controllerRef.current?.abort();
    if (!isPreviewMode) {
      clearInvestigation();
    }
    setReportModel(null);
    setFeedback({kind: 'none'});
    setExtracted(createEmptyExtractedInfo(activeMode));
    setPhase('input');
  }, [activeMode, clearInvestigation, isPreviewMode]);

  const handleInspectEmptyReport = useCallback(() => {
    setFeedback({kind: 'none'});
    setReportModel(buildEmptyReportModel(extracted, null));
    setPhase('report');
  }, [extracted]);

  const handleLoadFictionalSample = useCallback(async () => {
    if (!import.meta.env.DEV) return;
    const mod = await import('@/src/data/previewSampleReport');
    setFeedback({kind: 'none'});
    setReportModel(mod.FICTIONAL_PREVIEW_SAMPLE_REPORT);
    setPhase('report');
  }, []);

  // Phase 3 — Unified 8-section Investigation Report
  if (phase === 'report' && reportModel) {
    return (
      <div className="space-y-5">
        {feedback.kind === 'info' && (
          <div
            role="status"
            aria-live="polite"
            className="mx-auto flex w-full max-w-[920px] items-start gap-3 rounded-lg border border-[#681332]/25 bg-[#EED6DF]/28 px-5 py-3.5 print:hidden"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#681332]" aria-hidden="true" />
            <div>
              <p className="font-body text-[14px] font-semibold text-[#251C21]">{feedback.title}</p>
              <p className="mt-0.5 font-body text-[13.5px] leading-relaxed text-[#5C4A52]">
                {feedback.message}
              </p>
            </div>
          </div>
        )}

        <InvestigationReport report={reportModel} onStartNew={handleStartNew} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[820px]">
      <header className="mb-8">
        <h1 className="font-editorial text-[2rem] sm:text-[2.5rem] font-medium leading-[1.15] tracking-[-0.015em] text-[#251C21]">
          {t.investigation.heading}
        </h1>
        <p className="mt-2.5 font-body text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#78656E]">
          {t.investigation.subtitle}
        </p>
      </header>

      {/* Phase 1 — Scan-First Input */}
      {phase === 'input' && (
        <form
          noValidate
          onSubmit={(event) => void handleScanAndExtract(event)}
          className="space-y-7 rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-8 lg:p-10"
        >
          <InvestigationInputTabs activeMode={activeMode} onChange={handleModeChange} />

          <div>
            {activeMode === 'url' && (
              <URLInput
                url={urlValue}
                urlError={urlError}
                onUrlChange={(value) => {
                  setUrlValue(value);
                  setUrlError(undefined);
                }}
                onClearUrl={() => {
                  setUrlValue('');
                  setUrlError(undefined);
                }}
              />
            )}

            {activeMode === 'screenshot' && (
              <ScreenshotInput
                asset={screenshotAsset}
                fileError={screenshotError}
                onSelectAsset={handleScreenshotSelect}
                onRemoveAsset={handleScreenshotRemove}
                onFileError={setScreenshotError}
              />
            )}

            {activeMode === 'text' && (
              <TextInput
                claimText={textClaimValue}
                claimError={textError}
                onClaimTextChange={(value) => {
                  setTextClaimValue(value);
                  setTextError(undefined);
                }}
                onClearClaim={() => {
                  setTextClaimValue('');
                  setTextError(undefined);
                }}
              />
            )}
          </div>

          <PackagingEvidenceUpload
            packaging={packaging}
            onChangeSide={handlePackagingChange}
          />

          {feedback.kind === 'error' && (
            <InvestigationErrorState
              title={feedback.title}
              message={feedback.message}
              detail={feedback.detail}
              onSwitchToText={
                feedback.showSwitchToText ? () => handleModeChange('text') : undefined
              }
              onDismiss={() => setFeedback({kind: 'none'})}
            />
          )}

          <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-[#E5D5DA] pt-6 sm:flex-row sm:items-center">
            <p className="font-body text-[12.5px] leading-relaxed text-[#78656E]">
              {isPreviewMode
                ? 'Development Preview — Backend Not Connected. Live investigation and save operations are disabled.'
                : 'Scan first to populate extracted details. Missing fields are always shown as unavailable.'}
            </p>
            <InvestigationSubmitButton
              isSubmitting={false}
              label="Scan & Extract"
              icon="scan"
            />
          </div>

          {import.meta.env.DEV && isPreviewMode && (
            <div className="border-t border-[#E5D5DA]/80 pt-5">
              <p className="font-body text-[12px] font-medium text-[#78656E]">
                Developer preview inspection tools (excluded from production builds):
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleInspectEmptyReport}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#E5D5DA] bg-[#F8F4EE] px-3.5 py-1.5 font-body text-[12.5px] font-medium text-[#251C21] hover:border-[#681332]/40 hover:text-[#681332]"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inspect Empty Report</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleLoadFictionalSample()}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#B85C7C]/45 bg-[#EED6DF]/35 px-3.5 py-1.5 font-body text-[12.5px] font-medium text-[#4E0E26] hover:border-[#681332]"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Preview Fictional Sample Report</span>
                </button>
              </div>
            </div>
          )}
        </form>
      )}

      {/* Phase 2 — Editable Extracted Information Review */}
      {phase === 'review' && (
        <div className="space-y-7 rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-8 lg:p-10">
          <ExtractedInfoPanel
            info={extracted}
            onUpdateField={handleUpdateExtractedField}
            onBackToScan={() => {
              setFeedback({kind: 'none'});
              setPhase('input');
            }}
          />

          <PackagingEvidenceUpload
            packaging={packaging}
            onChangeSide={handlePackagingChange}
          />

          <InvestigationOptionsPanel
            includeRegulatoryEvidence={includeRegulatoryEvidence}
            onToggleRegulatoryEvidence={setIncludeRegulatoryEvidence}
          />

          {feedback.kind === 'error' && (
            <InvestigationErrorState
              title={feedback.title}
              message={feedback.message}
              detail={feedback.detail}
              onRetry={
                feedback.canRetry ? () => void executeContinueInvestigation() : undefined
              }
              onDismiss={() => setFeedback({kind: 'none'})}
            />
          )}

          <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-[#E5D5DA] pt-6 sm:flex-row sm:items-center">
            <p className="font-body text-[12.5px] leading-relaxed text-[#78656E]">
              {isPreviewMode
                ? 'Development Preview — Backend Not Connected. Submitting live investigations is disabled.'
                : t.investigation.notices.noAnalysisGeneratedNote}
            </p>
            <InvestigationSubmitButton
              type="button"
              isSubmitting={false}
              disabled={isPreviewMode}
              label="Continue Investigation"
              icon="arrow"
              onClick={() => void executeContinueInvestigation()}
            />
          </div>
        </div>
      )}

      {/* Phase — Indeterminate Backend Processing */}
      {phase === 'analyzing' && (
        <InvestigationLoadingState
          message="Submitting your investigation to the UNLOOP backend…"
          showActivities
          onCancel={handleCancelActiveRequest}
        />
      )}
    </div>
  );
}
