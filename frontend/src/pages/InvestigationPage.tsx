import { useMemo, useRef, useState, type DragEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Brain,
  Camera,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileText,
  HeartPulse,
  HelpCircle,
  Image as ImageIcon,
  ImagePlus,
  Info,
  Link2,
  Loader2,
  RefreshCw,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { DemoBanner } from "@/components/common/DemoBanner";
import { OpportunityCostCalculator } from "@/components/common/OpportunityCostCalculator";
import { PauseModal } from "@/components/common/PauseModal";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useInvestigation } from "@/context/InvestigationContext";
import { usePreferences } from "@/context/PreferencesContext";
import { useUserData } from "@/context/UserDataContext";
import { exportReportSummaryPng } from "@/lib/reportExport";
import { resolveVoiceInterrupt } from "@/lib/voiceInterrupt";
import { cn } from "@/lib/utils";
import {
  buildDemoInvestigation,
  isInvestigationBackendReady,
  submitScreenshotInvestigation,
  submitTextInvestigation,
  submitUrlInvestigation,
  type DemoSampleKind,
} from "@/services/investigationService";
import { ApiError } from "@/types/api";
import type {
  ClaimItem,
  EvidenceStatus,
  InvestigationResult,
  PipelineStageState,
} from "@/types/investigation";

type InputTab = "screenshot" | "url" | "text";

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/jpg"]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const STAGE_KEYS = ["extract", "context", "claims", "persuasion", "prepare"] as const;
const PIPELINE_KEYS = ["ocr", "mlPersuasion", "ragEvidence", "llmSummary"] as const;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderHighlightedText(text: string, triggers: string[]): ReactNode {
  const uniqueTriggers = Array.from(
    new Set(triggers.map((w) => w.trim()).filter((w) => w.length >= 2))
  ).sort((a, b) => b.length - a.length);

  if (!uniqueTriggers.length) return text;

  const pattern = new RegExp(`(${uniqueTriggers.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    const isMatch = uniqueTriggers.some((w) => w.toLowerCase() === part.toLowerCase());
    if (!isMatch) return <span key={idx}>{part}</span>;
    return (
      <mark
        key={idx}
        className="rounded bg-[#EED6DF] px-1 py-0.5 font-medium text-[#4E0D25]"
      >
        {part}
      </mark>
    );
  });
}

function ClaimStatusBadge({ status }: { status: EvidenceStatus }) {
  const { t } = useTranslation();
  if (status === "supported") {
    return (
      <Badge tone="supported">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        {t("claim.supported")}
      </Badge>
    );
  }
  if (status === "likely_misleading") {
    return (
      <Badge tone="misleading">
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
        {t("claim.misleading")}
      </Badge>
    );
  }
  if (status === "no_evidence") {
    return (
      <Badge tone="neutral">
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        {t("states.noEvidenceTitle")}
      </Badge>
    );
  }
  return (
    <Badge tone="verify">
      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      {t("claim.verify")}
    </Badge>
  );
}

function PipelineStateBadge({ state }: { state: PipelineStageState }) {
  const { t } = useTranslation();
  const tone =
    state === "complete"
      ? "supported"
      : state === "partial"
      ? "verify"
      : state === "failed"
      ? "misleading"
      : "neutral";
  return <Badge tone={tone}>{t(`hybrid.stageStates.${state}`)}</Badge>;
}

function ExpandableClaimCard({ claim }: { claim: ClaimItem }) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  return (
    <li className="rounded-xl border border-[#E5D9DD] bg-[#F8F4EE]/60">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-start justify-between gap-3 p-3.5 text-left"
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-[#251C21]">“{claim.originalClaim}”</p>
            <ClaimStatusBadge status={claim.status} />
          </div>
          {claim.explanation && (
            <p className="text-xs leading-relaxed text-[#3B3036]">{claim.explanation}</p>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 pt-0.5 text-[11px] font-semibold text-[#681332]">
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              expanded && "rotate-180"
            )}
            aria-hidden="true"
          />
        </span>
      </button>

      {expanded && (
        <div className="space-y-2 border-t border-[#E5D9DD] bg-white px-3.5 py-3 text-xs rounded-b-xl">
          {claim.supportingEvidence && (
            <p className="rounded-lg bg-[#EAF5EE] px-2.5 py-2 text-[#1D6F42]">
              <strong>{t("evidence.supportingEvidence")}:</strong> {claim.supportingEvidence}
            </p>
          )}
          {claim.contradictingEvidence && (
            <p className="rounded-lg bg-[#FCEBEC] px-2.5 py-2 text-[#A32028]">
              <strong>{t("evidence.contradictingEvidence")}:</strong> {claim.contradictingEvidence}
            </p>
          )}
          {claim.source ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#665860]">
              <span>
                <strong className="text-[#251C21]">{t("evidence.issuingOrg")}:</strong>{" "}
                {claim.source.organization}
              </span>
              {claim.source.date && (
                <span>
                  <strong className="text-[#251C21]">{t("evidence.relevantDate")}:</strong>{" "}
                  {claim.source.date}
                </span>
              )}
              {claim.source.url && (
                <a
                  href={claim.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#681332] hover:underline"
                >
                  {claim.source.title || t("claim.viewSource")}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
          ) : (
            <p className="text-[#665860]">{t("hybrid.noCitationRetrieved")}</p>
          )}
        </div>
      )}
    </li>
  );
}

export function InvestigationPage() {
  const { t } = useTranslation();
  const { activeResult, setActiveInvestigation, clearInvestigation } = useInvestigation();
  const { language, setDemoMode } = usePreferences();
  const { logInvestigationToDiary } = useUserData();

  const [tab, setTab] = useState<InputTab>("screenshot");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [frontPreviewUrl, setFrontPreviewUrl] = useState<string | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [backPreviewUrl, setBackPreviewUrl] = useState<string | null>(null);
  const [showOptionalPhotos, setShowOptionalPhotos] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [urlValue, setUrlValue] = useState("");
  const [textValue, setTextValue] = useState("");

  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [processingStage, setProcessingStage] = useState<number | null>(null);
  const [pauseModalOpen, setPauseModalOpen] = useState(false);
  const [pauseReflectionActive, setPauseReflectionActive] = useState(false);
  const [diaryLogged, setDiaryLogged] = useState(false);

  const voiceInterrupt = useMemo(
    () => resolveVoiceInterrupt(activeResult, language),
    [activeResult, language]
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const frontInputRef = useRef<HTMLInputElement | null>(null);
  const backInputRef = useRef<HTMLInputElement | null>(null);
  const backendReady = isInvestigationBackendReady();

  const validateImage = (file: File): boolean => {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setValidationError(t("investigation.validation.imageType"));
      return false;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setValidationError(t("investigation.validation.imageSize"));
      return false;
    }
    return true;
  };

  const applySelectedFile = (file: File | undefined) => {
    setValidationError(null);
    setApiError(null);
    if (!file || !validateImage(file)) return;
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const applyProductPhoto = (side: "front" | "back", file: File | undefined) => {
    setValidationError(null);
    if (!file || !validateImage(file)) return;
    const url = URL.createObjectURL(file);
    if (side === "front") {
      if (frontPreviewUrl) URL.revokeObjectURL(frontPreviewUrl);
      setFrontFile(file);
      setFrontPreviewUrl(url);
    } else {
      if (backPreviewUrl) URL.revokeObjectURL(backPreviewUrl);
      setBackFile(file);
      setBackPreviewUrl(url);
    }
  };

  const removeImage = () => {
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImageFile(null);
    setImagePreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeProductPhoto = (side: "front" | "back") => {
    if (side === "front") {
      if (frontPreviewUrl) URL.revokeObjectURL(frontPreviewUrl);
      setFrontFile(null);
      setFrontPreviewUrl(null);
      if (frontInputRef.current) frontInputRef.current.value = "";
    } else {
      if (backPreviewUrl) URL.revokeObjectURL(backPreviewUrl);
      setBackFile(null);
      setBackPreviewUrl(null);
      if (backInputRef.current) backInputRef.current.value = "";
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    applySelectedFile(event.dataTransfer.files?.[0]);
  };

  const validateCurrentTab = (): boolean => {
    setValidationError(null);
    if (tab === "screenshot") {
      if (!imageFile) {
        setValidationError(t("investigation.validation.imageRequired"));
        return false;
      }
      return true;
    }
    if (tab === "url") {
      if (!urlValue.trim()) {
        setValidationError(t("investigation.validation.urlRequired"));
        return false;
      }
      try {
        const parsed = new URL(urlValue.trim());
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          setValidationError(t("investigation.validation.urlInvalid"));
          return false;
        }
      } catch {
        setValidationError(t("investigation.validation.urlInvalid"));
        return false;
      }
      return true;
    }
    if (!textValue.trim()) {
      setValidationError(t("investigation.validation.textRequired"));
      return false;
    }
    return true;
  };

  const runVisualStages = async (task: () => Promise<InvestigationResult>) => {
    setProcessingStage(0);
    setApiError(null);
    setDiaryLogged(false);

    const stageTimer = window.setInterval(() => {
      setProcessingStage((prev) =>
        prev === null ? null : Math.min(STAGE_KEYS.length - 1, prev + 1)
      );
    }, 320);

    try {
      const result = await task();
      setProcessingStage(STAGE_KEYS.length - 1);
      window.setTimeout(() => {
        setActiveInvestigation(result);
        setProcessingStage(null);
      }, 220);
    } catch (error) {
      setProcessingStage(null);
      // Preserves user's uploaded image / URL / text for clean retry
      setApiError(error instanceof ApiError ? error.message : t("states.errorMessage"));
    } finally {
      window.clearInterval(stageTimer);
    }
  };

  const handleScan = async () => {
    setApiError(null);
    if (!validateCurrentTab()) return;

    if (!backendReady) {
      setApiError(t("investigation.backendUnavailableBody"));
      return;
    }

    setDemoMode(false);
    const extras = { frontImage: frontFile, backImage: backFile };
    await runVisualStages(async () => {
      if (tab === "screenshot" && imageFile) {
        return submitScreenshotInvestigation(imageFile, extras);
      }
      if (tab === "url") {
        return submitUrlInvestigation(urlValue.trim(), extras);
      }
      return submitTextInvestigation(textValue.trim(), extras);
    });
  };

  const handleLoadDemo = async (sample: DemoSampleKind) => {
    setValidationError(null);
    setApiError(null);
    setDemoMode(true);
    await runVisualStages(
      () =>
        new Promise<InvestigationResult>((resolve) => {
          window.setTimeout(() => {
            const base = buildDemoInvestigation(sample);
            resolve({
              ...base,
              adPreviewUrl: sample === "skincare" && imagePreviewUrl ? imagePreviewUrl : base.adPreviewUrl,
              frontImageUrl: frontPreviewUrl || base.frontImageUrl,
              backImageUrl: backPreviewUrl || base.backImageUrl,
            });
          }, 900);
        })
    );
  };

  const triggerWords = useMemo(
    () =>
      activeResult
        ? activeResult.persuasionTechniques
            .filter((item) => item.detected)
            .flatMap((item) => item.triggerWords)
        : [],
    [activeResult]
  );

  // Loading / Processing stages view
  if (processingStage !== null) {
    return (
      <Card className="mx-auto max-w-xl p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5E8ED] text-[#681332]">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#251C21]">
              {t("investigation.stagesTitle")}
            </h2>
            <p className="text-xs text-[#665860]">{t("investigation.scanning")}</p>
          </div>
        </div>

        <ol className="space-y-2.5" aria-live="polite">
          {STAGE_KEYS.map((key, index) => {
            const done = index < processingStage;
            const current = index === processingStage;
            return (
              <li
                key={key}
                className={cn(
                  "flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors",
                  done
                    ? "border-[#B7DEC6] bg-[#EAF5EE] text-[#1D6F42]"
                    : current
                    ? "border-[#E3C1CE] bg-[#F5E8ED] text-[#681332]"
                    : "border-[#E5D9DD] bg-white text-[#8A7A82]"
                )}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : current ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                ) : (
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#D3BFC6]" />
                )}
                <span>{t(`investigation.stages.${key}`)}</span>
              </li>
            );
          })}
        </ol>
      </Card>
    );
  }

  // Hybrid ML + LLM + RAG Investigation Results View
  if (activeResult) {
    const interventionRequired = voiceInterrupt.interventionRequired;
    const detectedTechniques = activeResult.persuasionTechniques.filter((p) => p.detected);

    const claimCounts = {
      supported: activeResult.claims.filter((c) => c.status === "supported").length,
      verify: activeResult.claims.filter((c) => c.status === "needs_verification").length,
      misleading: activeResult.claims.filter((c) => c.status === "likely_misleading").length,
      noEvidence: activeResult.claims.filter((c) => c.status === "no_evidence").length,
    };

    const handleLogDiary = () => {
      logInvestigationToDiary(activeResult);
      setDiaryLogged(true);
    };

    const handlePauseDecision = () => {
      setPauseReflectionActive(true);
      setPauseModalOpen(false);
    };

    const handleContinueDecision = () => {
      setPauseModalOpen(false);
    };

    return (
      <div className="space-y-5">
        {activeResult.isDemo && <DemoBanner />}

        {/* Partial results / pipeline stage transparency banner */}
        {(activeResult.isPartial || activeResult.pipelineStatus) && (
          <div
            role="status"
            className="rounded-2xl border border-[#E5D9DD] bg-white p-4"
          >
            {activeResult.isPartial && (
              <div className="mb-3 flex items-start gap-2.5 text-sm text-[#915B00]">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-bold">{t("hybrid.partialBannerTitle")}</p>
                  <p className="mt-0.5 text-xs text-[#665860]">{t("hybrid.partialBannerBody")}</p>
                </div>
              </div>
            )}
            {activeResult.pipelineStatus && (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {PIPELINE_KEYS.map((stage) => (
                  <div
                    key={stage}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#F8F4EE] px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-[#251C21]">
                      {t(`hybrid.pipelineLabels.${stage}`)}
                    </span>
                    <PipelineStateBadge state={activeResult.pipelineStatus![stage]} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Header + Quick Actions (Diary, Quick Check, Export, New Scan) */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-extrabold text-[#251C21] sm:text-2xl">
              {activeResult.productName || t("results.title")}
            </h2>
            <p className="mt-0.5 text-xs text-[#665860]">
              {activeResult.category || "—"} · {t("hybrid.neutralReminder")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button variant="soft" size="sm" onClick={() => setPauseModalOpen(true)}>
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              {t("quickCheck.openButton")}
            </Button>
            <Button variant="outline" size="sm" onClick={handleLogDiary} disabled={diaryLogged}>
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {diaryLogged ? t("hybrid.loggedToDiary") : t("hybrid.logToDiary")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportReportSummaryPng(activeResult)}>
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
              {t("hybrid.exportPng")}
            </Button>
            <Link
              to="/app/reports/current"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              {t("hybrid.downloadPdf")}
            </Link>
            <Button variant="ghost" size="sm" onClick={clearInvestigation}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {t("investigation.newScan")}
            </Button>
          </div>
        </div>

        {/* Pause reminder banner driven strictly by backend intervention_required */}
        {interventionRequired && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9CFA0] bg-[#FCF4E2] px-4 py-3 text-sm text-[#915B00]"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-display font-bold">{t("pause.title")}</p>
                <p className="mt-0.5 text-xs text-[#7A4D00]">
                  {pauseReflectionActive
                    ? t("pause.pausedBannerBody")
                    : t("pause.neutralLead")}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setPauseModalOpen(true)}>
              {t("quickCheck.openButton")}
            </Button>
          </div>
        )}

        {/* Strictly SEPARATE Influence Score vs Evidence Status (NO universal genuine/fake badge!) */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-5">
            <p className="text-xs font-bold text-[#681332]">
              {t("hybrid.separateScoreTitle")}
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="tabular-nums font-display text-3xl font-extrabold text-[#681332]">
                {typeof activeResult.influenceScore === "number"
                  ? activeResult.influenceScore
                  : "—"}
              </span>
              <span className="text-sm font-medium text-[#665860]">/ 100</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#665860]">
              {t("hybrid.separateScoreHint")}
            </p>
          </Card>

          <Card className="p-5">
            <p className="text-xs font-bold text-[#251C21]">
              {t("hybrid.separateEvidenceTitle")}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <Badge tone="supported">
                {t("claim.supported")}: {claimCounts.supported}
              </Badge>
              <Badge tone="verify">
                {t("claim.verify")}: {claimCounts.verify}
              </Badge>
              <Badge tone="misleading">
                {t("claim.misleading")}: {claimCounts.misleading}
              </Badge>
              <Badge tone="neutral">
                {t("states.noEvidenceTitle")}: {claimCounts.noEvidence}
              </Badge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#665860]">
              {t("hybrid.separateEvidenceHint")}
            </p>
          </Card>
        </div>

        {/* Desktop split-screen: original ad + highlighted OCR on left; claims & intelligence on right */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left pane */}
          <div className="space-y-5 lg:col-span-5">
            <Card className="p-5">
              <h3 className="font-display text-sm font-bold text-[#251C21]">
                {t("investigation.results.originalAd")}
              </h3>

              {(activeResult.adPreviewUrl || activeResult.frontImageUrl || activeResult.backImageUrl) && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {activeResult.adPreviewUrl && (
                    <img
                      src={activeResult.adPreviewUrl}
                      alt={activeResult.productName || "Uploaded advertisement preview"}
                      className="max-h-60 w-full rounded-xl border border-[#E5D9DD] bg-[#F8F4EE] object-contain sm:col-span-2"
                    />
                  )}
                  {activeResult.frontImageUrl && (
                    <img
                      src={activeResult.frontImageUrl}
                      alt="Product front label"
                      className="max-h-40 w-full rounded-xl border border-[#E5D9DD] bg-[#F8F4EE] object-contain"
                    />
                  )}
                  {activeResult.backImageUrl && (
                    <img
                      src={activeResult.backImageUrl}
                      alt="Product back label"
                      className="max-h-40 w-full rounded-xl border border-[#E5D9DD] bg-[#F8F4EE] object-contain"
                    />
                  )}
                </div>
              )}

              <div className="mt-4">
                <p className="mb-1.5 text-xs font-semibold text-[#665860]">
                  {t("investigation.results.extractedText")}
                </p>
                <div className="rounded-xl border border-[#E5D9DD] bg-[#F8F4EE] p-4 text-sm leading-relaxed text-[#251C21]">
                  {activeResult.extractedText
                    ? renderHighlightedText(activeResult.extractedText, triggerWords)
                    : t("states.unavailableShort")}
                </div>
                {detectedTechniques.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {detectedTechniques.map((tech) => (
                      <Badge key={tech.id} tone="brand">
                        {t(`psychology.techniques.${tech.id}`)}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            {/* Direct handoff to Emotional Appeal where Voice Companion audio lives */}
            <Card className="p-5">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5E8ED] text-[#681332]">
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-sm font-bold text-[#251C21]">
                    {t("voiceCompanion.title")}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#665860]">
                    {t("emotional.audioLocationHint")}
                  </p>
                  <Link
                    to="/app/emotional-appeal"
                    className={cn(
                      buttonVariants({ variant: "soft", size: "sm" }),
                      "mt-3 w-full justify-between sm:w-auto"
                    )}
                  >
                    <span>{t("emotional.openAudioCta")}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Card>
          </div>

          {/* Right pane */}
          <div className="space-y-5 lg:col-span-7">
            {/* Observed vs. Independently Verified comparison */}
            <Card className="p-5">
              <h3 className="font-display text-sm font-bold text-[#251C21]">
                {t("hybrid.observedVsVerifiedTitle")}
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E5D9DD] bg-[#F8F4EE] p-3.5">
                  <p className="text-xs font-bold text-[#251C21]">{t("hybrid.observedTitle")}</p>
                  {activeResult.observedInfo && activeResult.observedInfo.length > 0 ? (
                    <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#3B3036]">
                      {activeResult.observedInfo.map((line) => (
                        <li key={line}>• {line}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-[#665860]">{t("hybrid.observedEmpty")}</p>
                  )}
                </div>

                <div className="rounded-xl border border-[#B7DEC6] bg-[#EAF5EE]/50 p-3.5">
                  <p className="text-xs font-bold text-[#1D6F42]">{t("hybrid.verifiedTitle")}</p>
                  {activeResult.verifiedInfo && activeResult.verifiedInfo.length > 0 ? (
                    <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#1D6F42]">
                      {activeResult.verifiedInfo.map((line) => (
                        <li key={line}>• {line}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-[#3B3036]">{t("hybrid.verifiedEmpty")}</p>
                  )}
                </div>
              </div>
            </Card>

            {/* Claim-wise findings with expandable source citations */}
            <Card className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[#251C21]">
                  {t("investigation.results.claimsTitle")}
                </h3>
                <span className="text-[11px] text-[#665860]">{t("hybrid.showCitations")}</span>
              </div>
              {activeResult.claims.length === 0 ? (
                <p className="mt-2 text-sm text-[#665860]">
                  {t("investigation.results.noClaims")}
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {activeResult.claims.map((claim) => (
                    <ExpandableClaimCard key={claim.id} claim={claim} />
                  ))}
                </ul>
              )}
            </Card>

            {/* Missing evidence & optional additional-input requests */}
            {((activeResult.missingEvidence && activeResult.missingEvidence.length > 0) ||
              (activeResult.requestedInputs && activeResult.requestedInputs.length > 0)) && (
              <Card className="border-[#E9CFA0] bg-[#FCF4E2]/55 p-5">
                <h3 className="font-display text-sm font-bold text-[#915B00]">
                  {t("hybrid.missingEvidenceTitle")}
                </h3>
                {activeResult.missingEvidence && activeResult.missingEvidence.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#7A4D00]">
                    {activeResult.missingEvidence.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                )}
                {activeResult.requestedInputs && activeResult.requestedInputs.length > 0 && (
                  <div className="mt-3 border-t border-[#E9CFA0] pt-3">
                    <p className="text-xs font-semibold text-[#915B00]">
                      {t("hybrid.requestedInputsLabel")}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {activeResult.requestedInputs.map((req) => (
                        <Badge key={req.key} tone="neutral" className="bg-white">
                          {req.label}
                        </Badge>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowOptionalPhotos(true);
                        clearInvestigation();
                      }}
                      className="mt-3 border-[#D9B675] bg-white"
                    >
                      <Camera className="h-4 w-4 text-[#681332]" aria-hidden="true" />
                      {t("hybrid.addRequestedPhotos")}
                    </Button>
                  </div>
                )}
              </Card>
            )}

            {/* Inline Opportunity-cost calculator */}
            <OpportunityCostCalculator defaultPrice={activeResult.advertisedPrice} />

            {/* Module handoff links */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Link
                to="/app/evidence"
                className={cn(
                  buttonVariants({ variant: "primary", size: "md" }),
                  "justify-between"
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {t("investigation.results.openEvidence")}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/app/psychology"
                className={cn(
                  buttonVariants({ variant: "outline", size: "md" }),
                  "justify-between"
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <Brain className="h-4 w-4" aria-hidden="true" />
                  {t("investigation.results.openPsychology")}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/app/emotional-appeal"
                className={cn(
                  buttonVariants({ variant: "outline", size: "md" }),
                  "justify-between"
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <HeartPulse className="h-4 w-4" aria-hidden="true" />
                  {t("investigation.results.openEmotional")}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/app/reports/current"
                className={cn(
                  buttonVariants({ variant: "soft", size: "md" }),
                  "justify-between"
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  {t("investigation.results.viewFinalReport")}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <PauseModal
          open={pauseModalOpen}
          onClose={handleContinueDecision}
          defaultPrice={activeResult.advertisedPrice}
          interventionRequired={interventionRequired}
          hideVoice
          onPause={handlePauseDecision}
          onSaveToDiary={handleLogDiary}
          diarySaved={diaryLogged}
          onContinueAnyway={handleContinueDecision}
        />
      </div>
    );
  }

  // Input Submission Workspace
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
          {t("investigation.title")}
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-[#665860]">
          {t("investigation.subtitle")}
        </p>
      </div>

      <Card className="p-5 sm:p-6">
        {/* Input mode tabs */}
        <div
          role="tablist"
          aria-label={t("investigation.tabsLabel")}
          className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F3ECE3] p-1"
        >
          {(
            [
              { id: "screenshot", labelKey: "investigation.tabScreenshot", icon: ImagePlus },
              { id: "url", labelKey: "investigation.tabUrl", icon: Link2 },
              { id: "text", labelKey: "investigation.tabText", icon: Type },
            ] as const
          ).map(({ id, labelKey, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setTab(id);
                  setValidationError(null);
                  setApiError(null);
                }}
                className={cn(
                  "flex min-h-10 items-center justify-center gap-2 rounded-[10px] px-2.5 text-sm font-semibold transition-colors",
                  active
                    ? "bg-white text-[#681332] shadow-sm"
                    : "text-[#665860] hover:text-[#251C21]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{t(labelKey)}</span>
              </button>
            );
          })}
        </div>

        {/* Tab panels */}
        <div className="mt-5" role="tabpanel">
          {tab === "screenshot" && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                className="sr-only"
                onChange={(e) => applySelectedFile(e.target.files?.[0])}
              />

              {!imagePreviewUrl ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors",
                    isDragging
                      ? "border-[#681332] bg-[#F5E8ED]/60"
                      : "border-[#D3BFC6] bg-[#F8F4EE]/70"
                  )}
                >
                  <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#EED6DF]/80 text-[#681332]">
                    <Upload className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="font-display text-base font-bold text-[#251C21]">
                    {t("investigation.dropTitle")}
                  </p>
                  <p className="mt-1 text-xs text-[#665860]">{t("investigation.dropHint")}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4"
                  >
                    {t("investigation.browseButton")}
                  </Button>
                </div>
              ) : (
                <div className="rounded-2xl border border-[#E5D9DD] bg-[#F8F4EE] p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <img
                      src={imagePreviewUrl}
                      alt="Selected advertisement screenshot preview"
                      className="max-h-56 w-full rounded-xl border border-[#E5D9DD] bg-white object-contain sm:w-56"
                    />
                    <div className="flex flex-1 flex-col justify-between gap-3">
                      <div>
                        <p className="truncate text-sm font-semibold text-[#251C21]">
                          {imageFile?.name}
                        </p>
                        <Badge tone="brand" className="mt-2">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          {t("investigation.ocrReady")}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          {t("investigation.replaceImage")}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={removeImage}>
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          {t("investigation.removeImage")}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "url" && (
            <div>
              <label
                htmlFor="investigation-url"
                className="mb-1.5 block text-sm font-medium text-[#251C21]"
              >
                {t("investigation.urlLabel")}
              </label>
              <div className="flex gap-2">
                <Input
                  id="investigation-url"
                  type="url"
                  value={urlValue}
                  onChange={(e) => {
                    setUrlValue(e.target.value);
                    setValidationError(null);
                  }}
                  placeholder={t("investigation.urlPlaceholder")}
                  hasError={Boolean(validationError)}
                />
                {urlValue && (
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={t("investigation.clearButton")}
                    onClick={() => setUrlValue("")}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </Button>
                )}
              </div>
              <p className="mt-2 text-xs text-[#665860]">{t("investigation.urlStatusNote")}</p>
            </div>
          )}

          {tab === "text" && (
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="investigation-text"
                  className="text-sm font-medium text-[#251C21]"
                >
                  {t("investigation.textLabel")}
                </label>
                <span className="tabular-nums text-xs text-[#665860]">
                  {t("investigation.charCount", { count: textValue.length })}
                </span>
              </div>
              <textarea
                id="investigation-text"
                rows={5}
                value={textValue}
                onChange={(e) => {
                  setTextValue(e.target.value);
                  setValidationError(null);
                }}
                placeholder={t("investigation.textPlaceholder")}
                className={cn(
                  "w-full rounded-[10px] border bg-white p-3.5 text-sm text-[#251C21] placeholder:text-[#8A7A82] focus-visible:outline-2 focus-visible:outline-[#681332]",
                  validationError ? "border-[#A32028]" : "border-[#D3BFC6] hover:border-[#B85C7C]"
                )}
              />
              {textValue && (
                <div className="mt-2 flex justify-end">
                  <Button variant="ghost" size="sm" onClick={() => setTextValue("")}>
                    <X className="h-4 w-4" aria-hidden="true" />
                    {t("investigation.clearButton")}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Optional Front & Back Product Image Upload (across all input modes) */}
        <div className="mt-5 rounded-xl border border-[#E5D9DD] bg-[#F8F4EE]/70">
          <button
            type="button"
            aria-expanded={showOptionalPhotos}
            onClick={() => setShowOptionalPhotos((prev) => !prev)}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Camera className="h-4 w-4 shrink-0 text-[#681332]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#251C21]">
                  {t("hybrid.optionalPhotosTitle")}
                </p>
                <p className="hidden truncate text-[11px] text-[#665860] sm:block">
                  {t("hybrid.optionalPhotosHint")}
                </p>
              </div>
            </div>
            <ChevronDown
              className={cn(
                "h-4 w-4 shrink-0 text-[#665860] transition-transform",
                showOptionalPhotos && "rotate-180"
              )}
              aria-hidden="true"
            />
          </button>

          {showOptionalPhotos && (
            <div className="grid gap-3 border-t border-[#E5D9DD] p-4 sm:grid-cols-2">
              {(["front", "back"] as const).map((side) => {
                const preview = side === "front" ? frontPreviewUrl : backPreviewUrl;
                const ref = side === "front" ? frontInputRef : backInputRef;
                const label =
                  side === "front" ? t("hybrid.frontPhoto") : t("hybrid.backPhoto");

                return (
                  <div
                    key={side}
                    className="rounded-xl border border-[#E5D9DD] bg-white p-3"
                  >
                    <input
                      ref={ref}
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      className="sr-only"
                      onChange={(e) => applyProductPhoto(side, e.target.files?.[0])}
                    />
                    <p className="text-xs font-semibold text-[#251C21]">{label}</p>
                    {preview ? (
                      <div className="mt-2 flex items-center gap-3">
                        <img
                          src={preview}
                          alt={label}
                          className="h-16 w-16 rounded-lg border border-[#E5D9DD] object-cover"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeProductPhoto(side)}
                          className="text-[#A32028]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          {t("investigation.removeImage")}
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => ref.current?.click()}
                        className="mt-2 w-full"
                      >
                        <ImagePlus className="h-4 w-4" aria-hidden="true" />
                        {t("hybrid.addPhoto")}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {validationError && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-[#E9BCC0] bg-[#FCEBEC] px-3.5 py-2.5 text-sm font-medium text-[#A32028]"
          >
            {validationError}
          </p>
        )}

        {/* Retryable API failure state preserving user input */}
        {apiError && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[#E9BCC0] bg-[#FCEBEC] px-4 py-3 text-sm text-[#A32028]"
          >
            <div>
              <p className="font-bold">
                {backendReady
                  ? t("hybrid.apiErrorTitle")
                  : t("investigation.backendUnavailableTitle")}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#7F1920]">{apiError}</p>
            </div>
            {backendReady && (
              <Button variant="outline" size="sm" onClick={handleScan}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                {t("hybrid.retryPreserved")}
              </Button>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Button size="lg" onClick={handleScan} className="w-full sm:w-auto">
            <SearchCheck className="h-4 w-4" aria-hidden="true" />
            {t("investigation.scanButton")}
          </Button>
          <p className="text-xs text-[#665860]">{t("hybrid.neutralReminder")}</p>
        </div>
      </Card>

      {/* Explicitly separated Demo Mode examples */}
      <div className="rounded-2xl border border-[#E9CFA0] bg-[#FCF4E2]/65 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#915B00]">
          {t("investigation.demoSamplesTitle")}
        </p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleLoadDemo("skincare")}
            className="border-[#D9B675] bg-white text-[#251C21]"
          >
            <ImagePlus className="h-4 w-4 text-[#681332]" aria-hidden="true" />
            {t("investigation.demoSkincare")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleLoadDemo("buy2get2")}
            className="border-[#D9B675] bg-white text-[#251C21]"
          >
            <Sparkles className="h-4 w-4 text-[#681332]" aria-hidden="true" />
            {t("investigation.demoBuy2Get2")}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default InvestigationPage;
