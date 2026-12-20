import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Download,
  ExternalLink,
  HelpCircle,
  Image as ImageIcon,
  Share2,
  Trash2,
  Volume2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { DemoBanner } from "@/components/common/DemoBanner";
import { StateFeedback } from "@/components/common/StateFeedback";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useInvestigation } from "@/context/InvestigationContext";
import { useUserData } from "@/context/UserDataContext";
import { exportReportSummaryPng, shareReportSummary } from "@/lib/reportExport";

export function ReportDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { activeResult } = useInvestigation();
  const { savedReports, saveReport, deleteReport } = useUserData();
  const [shareMsg, setShareMsg] = useState<string | null>(null);

  const savedRecord =
    id && id !== "current" ? savedReports.find((r) => r.id === id) : undefined;
  const result = id === "current" ? activeResult : savedRecord?.result;

  if (!result) {
    return (
      <div className="space-y-4">
        <StateFeedback
          kind="empty"
          title={t("reports.notFoundTitle")}
          message={t("reports.notFoundBody")}
        />
        <div className="flex justify-center">
          <Link to="/app/reports" className={buttonVariants({ variant: "primary" })}>
            {t("reports.backToReports")}
          </Link>
        </div>
      </div>
    );
  }

  const alreadySaved = savedReports.some((r) => r.result.id === result.id);
  const highInfluence =
    typeof result.influenceScore === "number" && result.influenceScore > 70;

  const supported = result.claims.filter((c) => c.status === "supported");
  const verify = result.claims.filter(
    (c) => c.status === "needs_verification" || c.status === "no_evidence"
  );
  const misleading = result.claims.filter((c) => c.status === "likely_misleading");

  const handleSave = () => {
    const rec = saveReport(result);
    if (id === "current") navigate(`/app/reports/${rec.id}`, { replace: true });
  };

  const handleDelete = () => {
    if (!savedRecord) return;
    if (window.confirm(t("reports.confirmDelete"))) {
      deleteReport(savedRecord.id);
      navigate("/app/reports", { replace: true });
    }
  };

  const handleShare = async () => {
    const status = await shareReportSummary(result);
    if (status === "copied") {
      setShareMsg(t("reports.shareCopied"));
      window.setTimeout(() => setShareMsg(null), 3000);
    }
  };



  return (
    <div className="space-y-5">
      {/* Toolbar — hidden when printing PDF */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          to="/app/reports"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("reports.backToReports")}
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={alreadySaved ? "soft" : "primary"}
            size="sm"
            onClick={handleSave}
            disabled={alreadySaved}
          >
            {alreadySaved ? (
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            )}
            {alreadySaved ? t("reports.saved") : t("reports.save")}
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Download className="h-4 w-4" aria-hidden="true" />
            {t("reports.downloadPdf")}
          </Button>
          <Button variant="outline" size="sm" onClick={() => exportReportSummaryPng(result)}>
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            {t("reports.exportImage")}
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="h-4 w-4" aria-hidden="true" />
            {t("reports.share")}
          </Button>
          {savedRecord && (
            <Button variant="ghost" size="sm" onClick={handleDelete} className="text-[#A32028]">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {t("reports.delete")}
            </Button>
          )}
        </div>
      </div>

      {shareMsg && (
        <p role="status" className="rounded-xl bg-[#EAF5EE] px-4 py-2 text-xs font-medium text-[#1D6F42] print:hidden">
          {shareMsg}
        </p>
      )}

      {/* Printable Report Sheet */}
      <article className="space-y-5 rounded-2xl border border-[#E5D9DD] bg-white p-6 sm:p-8 print:border-0 print:p-0">
        {result.isDemo && <DemoBanner />}

        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5D9DD] pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#B85C7C]">
              UNLOOP · {t("reports.reportHeading")}
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#251C21]">
              {result.productName || t("results.title")}
            </h2>
            <p className="mt-1 text-sm text-[#665860]">
              {result.category || t("states.unavailableShort")} ·{" "}
              {new Date(result.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F5E8ED] px-5 py-3 text-center">
            <span className="block text-xs font-semibold text-[#681332]">
              {t("investigation.results.influenceScore")}
            </span>
            <span className="tabular-nums font-display text-3xl font-extrabold text-[#681332]">
              {typeof result.influenceScore === "number" ? `${result.influenceScore}/100` : "—"}
            </span>
          </div>
        </header>

        {highInfluence && (
          <div className="flex items-start gap-3 rounded-xl border border-[#E9CFA0] bg-[#FCF4E2] px-4 py-3 text-sm text-[#915B00]">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">{t("pause.title")}</p>
              <p className="mt-0.5 text-xs">{t("pause.message")}</p>
            </div>
          </div>
        )}

        {/* Product preview & context */}
        <section className="grid gap-5 md:grid-cols-2">
          {result.adPreviewUrl && (
            <img
              src={result.adPreviewUrl}
              alt={result.productName || "Advertisement preview"}
              className="max-h-64 w-full rounded-xl border border-[#E5D9DD] bg-[#F8F4EE] object-contain"
            />
          )}
          <div className="space-y-2 text-sm text-[#3B3036]">
            {result.context && (
              <p>
                <strong className="text-[#251C21]">{t("investigation.results.context")}: </strong>
                {result.context}
              </p>
            )}
            {result.advertisingIntent && (
              <p>
                <strong className="text-[#251C21]">{t("investigation.results.intent")}: </strong>
                {result.advertisingIntent}
              </p>
            )}
            {typeof result.advertisedPrice === "number" && (
              <p className="tabular-nums">
                <strong className="text-[#251C21]">{t("investigation.results.pricingTitle")}: </strong>
                ₹{result.advertisedPrice.toLocaleString("en-IN")}
                {typeof result.originalPrice === "number" && (
                  <span className="ml-2 text-xs text-[#665860] line-through">
                    ₹{result.originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
              </p>
            )}
          </div>
        </section>

        {/* Three claim verification categories */}
        <section className="space-y-3">
          <h3 className="font-display text-base font-bold text-[#251C21]">
            {t("claims.title")}
          </h3>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl bg-[#EAF5EE]/65 p-3.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D6F42]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t("evidence.categories.supported")} ({supported.length})
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#251C21]">
                {supported.map((c) => (
                  <li key={c.id}>
                    • “{c.originalClaim}”
                    {c.source?.url && (
                      <a
                        href={c.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-1 inline-flex items-center text-[#681332] underline"
                      >
                        {t("claim.viewSource")}
                        <ExternalLink className="ml-0.5 h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </li>
                ))}
                {supported.length === 0 && <li className="text-[#665860]">—</li>}
              </ul>
            </div>

            <div className="rounded-xl bg-[#FCF4E2]/70 p-3.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#915B00]">
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {t("evidence.categories.verify")} ({verify.length})
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#251C21]">
                {verify.map((c) => (
                  <li key={c.id}>• “{c.originalClaim}”</li>
                ))}
                {verify.length === 0 && <li className="text-[#665860]">—</li>}
              </ul>
            </div>

            <div className="rounded-xl bg-[#FCEBEC]/70 p-3.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A32028]">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                {t("evidence.categories.misleading")} ({misleading.length})
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#251C21]">
                {misleading.map((c) => (
                  <li key={c.id}>• “{c.originalClaim}”</li>
                ))}
                {misleading.length === 0 && <li className="text-[#665860]">—</li>}
              </ul>
            </div>
          </div>
        </section>

        {/* Persuasion & emotional cues */}
        <section className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="font-display text-sm font-bold text-[#251C21]">
              {t("psychology.cardsTitle")}
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {result.persuasionTechniques
                .filter((p) => p.detected)
                .map((p) => (
                  <Badge key={p.id} tone="brand">
                    {t(`psychology.techniques.${p.id}`)}
                  </Badge>
                ))}
            </div>
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-[#251C21]">
              {t("emotional.cuesTitle")}
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {result.emotionalCues.map((cue) => (
                <Badge key={cue.id} tone="neutral">
                  {t(`emotional.categories.${cue.category}`)}: “{cue.triggerPhrase}”
                </Badge>
              ))}
              {result.emotionalCues.length === 0 && (
                <span className="text-xs text-[#665860]">{t("emotional.noCues")}</span>
              )}
            </div>
          </div>
        </section>

        {/* Neutral guidance + disclaimer */}
        <Card className="bg-[#F8F4EE] p-4 shadow-none">
          <h3 className="font-display text-sm font-bold text-[#251C21]">
            {t("reports.decisionGuidanceTitle")}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#3B3036]">
            {t("reports.decisionGuidanceBody")}
          </p>
          <p className="mt-2 text-xs font-medium text-[#681332]">
            {t("disclaimer.title")} {t("disclaimer.message")}
          </p>
        </Card>
      </article>

      {/* Link to Emotional Appeal page where audio summary lives */}
      <div className="print:hidden">
        <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5E8ED] text-[#681332]">
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="text-xs leading-relaxed text-[#665860]">
              {t("emotional.audioLocationHint")}
            </p>
          </div>
          <Link
            to="/app/emotional-appeal"
            className={buttonVariants({ variant: "soft", size: "sm" })}
          >
            {t("emotional.openAudioCta")}
          </Link>
        </Card>
      </div>
    </div>
  );
}

export default ReportDetailPage;
