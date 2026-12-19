import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Barcode,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  MessageSquare,
  TrendingDown,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { DemoBanner } from "@/components/common/DemoBanner";
import { StateFeedback } from "@/components/common/StateFeedback";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useInvestigation } from "@/context/InvestigationContext";
import { cn } from "@/lib/utils";
import type { ClaimItem } from "@/types/investigation";

const PriceHistoryChart = lazy(() => import("@/components/charts/PriceHistoryChart"));
const SentimentChart = lazy(() => import("@/components/charts/SentimentChart"));

function ClaimEvidenceCard({ claim }: { claim: ClaimItem }) {
  const { t } = useTranslation();

  const statusTone =
    claim.status === "supported"
      ? "supported"
      : claim.status === "likely_misleading"
      ? "misleading"
      : claim.status === "no_evidence"
      ? "neutral"
      : "verify";

  const statusLabel =
    claim.status === "supported"
      ? t("evidence.categories.supported")
      : claim.status === "likely_misleading"
      ? t("evidence.categories.misleading")
      : claim.status === "no_evidence"
      ? t("states.noEvidenceTitle")
      : t("evidence.categories.verify");

  return (
    <article className="rounded-2xl border border-[#E5D9DD] bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="font-display text-sm font-bold text-[#251C21]">“{claim.originalClaim}”</p>
        <Badge tone={statusTone}>{statusLabel}</Badge>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[#3B3036]">
        {claim.explanation ||
          (claim.status === "no_evidence"
            ? t("evidence.noEvidenceNote")
            : t("claim.noExplanation"))}
      </p>

      {claim.supportingEvidence && (
        <p className="mt-2.5 rounded-lg bg-[#EAF5EE] px-3 py-2 text-xs text-[#1D6F42]">
          <strong>{t("evidence.supportingEvidence")}:</strong> {claim.supportingEvidence}
        </p>
      )}
      {claim.contradictingEvidence && (
        <p className="mt-2.5 rounded-lg bg-[#FCEBEC] px-3 py-2 text-xs text-[#A32028]">
          <strong>{t("evidence.contradictingEvidence")}:</strong> {claim.contradictingEvidence}
        </p>
      )}

      {claim.source && (
        <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-[#E5D9DD] pt-3 text-xs text-[#665860]">
          <div>
            <dt className="inline font-semibold text-[#251C21]">{t("evidence.issuingOrg")}: </dt>
            <dd className="inline">{claim.source.organization}</dd>
          </div>
          {claim.source.date && (
            <div>
              <dt className="inline font-semibold text-[#251C21]">{t("evidence.relevantDate")}: </dt>
              <dd className="inline">{claim.source.date}</dd>
            </div>
          )}
          {claim.source.url && (
            <div className="w-full sm:w-auto">
              <a
                href={claim.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#681332] hover:underline"
              >
                {claim.source.title || t("claim.viewSource")}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          )}
        </dl>
      )}
    </article>
  );
}

export function EvidenceLookupPage() {
  const { t } = useTranslation();
  const { activeResult } = useInvestigation();

  if (!activeResult) {
    return (
      <div className="space-y-4">
        <StateFeedback
          kind="empty"
          title={t("evidence.noActiveTitle")}
          message={t("evidence.noActiveBody")}
        />
        <div className="flex justify-center">
          <Link to="/app/investigation" className={buttonVariants({ variant: "primary" })}>
            {t("evidence.goToInvestigation")}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const supportedClaims = activeResult.claims.filter((c) => c.status === "supported");
  const verifyClaims = activeResult.claims.filter(
    (c) => c.status === "needs_verification" || c.status === "no_evidence"
  );
  const misleadingClaims = activeResult.claims.filter((c) => c.status === "likely_misleading");

  return (
    <div className="space-y-6">
      {activeResult.isDemo && <DemoBanner />}

      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
          {t("evidence.title")}
        </h2>
        <p className="mt-1 text-sm text-[#665860]">
          {t("evidence.subtitle")} {t("evidence.trustedSourcesHint")}
        </p>
      </div>

      {/* Three claim verification categories */}
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="space-y-3 rounded-2xl border border-[#B7DEC6] bg-[#EAF5EE]/45 p-4">
          <header className="flex items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#1D6F42]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {t("evidence.categories.supported")}
            </h3>
            <span className="tabular-nums rounded-full bg-white px-2 py-0.5 text-xs font-bold text-[#1D6F42]">
              {supportedClaims.length}
            </span>
          </header>
          {supportedClaims.length === 0 ? (
            <p className="text-xs text-[#3B3036]">{t("evidence.emptyCategory")}</p>
          ) : (
            supportedClaims.map((c) => <ClaimEvidenceCard key={c.id} claim={c} />)
          )}
        </section>

        <section className="space-y-3 rounded-2xl border border-[#E9CFA0] bg-[#FCF4E2]/55 p-4">
          <header className="flex items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#915B00]">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              {t("evidence.categories.verify")}
            </h3>
            <span className="tabular-nums rounded-full bg-white px-2 py-0.5 text-xs font-bold text-[#915B00]">
              {verifyClaims.length}
            </span>
          </header>
          {verifyClaims.length === 0 ? (
            <p className="text-xs text-[#3B3036]">{t("evidence.emptyCategory")}</p>
          ) : (
            verifyClaims.map((c) => <ClaimEvidenceCard key={c.id} claim={c} />)
          )}
        </section>

        <section className="space-y-3 rounded-2xl border border-[#E9BCC0] bg-[#FCEBEC]/55 p-4">
          <header className="flex items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#A32028]">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              {t("evidence.categories.misleading")}
            </h3>
            <span className="tabular-nums rounded-full bg-white px-2 py-0.5 text-xs font-bold text-[#A32028]">
              {misleadingClaims.length}
            </span>
          </header>
          {misleadingClaims.length === 0 ? (
            <p className="text-xs text-[#3B3036]">{t("evidence.emptyCategory")}</p>
          ) : (
            misleadingClaims.map((c) => <ClaimEvidenceCard key={c.id} claim={c} />)
          )}
        </section>
      </div>

      {/* Barcode & Licence info (Frontend Lead role card requirement) */}
      <Card className="p-5">
        <div className="flex items-center gap-2.5">
          <Barcode className="h-5 w-5 text-[#681332]" aria-hidden="true" />
          <h3 className="font-display text-base font-bold text-[#251C21]">
            {t("evidence.barcodeTitle")}
          </h3>
        </div>
        {activeResult.barcode || (activeResult.licenceInfo && activeResult.licenceInfo.length > 0) ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {activeResult.barcode && (
              <div className="rounded-xl bg-[#F8F4EE] p-3">
                <span className="text-xs text-[#665860]">{t("evidence.barcodeLabel")}</span>
                <p className="tabular-nums mt-0.5 font-mono text-sm font-semibold text-[#251C21]">
                  {activeResult.barcode}
                </p>
              </div>
            )}
            {activeResult.licenceInfo?.map((lic) => (
              <div key={lic.authority} className="rounded-xl bg-[#F8F4EE] p-3">
                <span className="text-xs text-[#665860]">{lic.authority}</span>
                <p className="mt-0.5 text-sm font-semibold text-[#251C21]">
                  {lic.licenceNumber || t("states.unavailableShort")}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-[#665860]">{t("evidence.licenceUnavailable")}</p>
        )}
      </Card>

      {/* Offer & Price History */}
      <Card className="p-5">
        <div className="flex items-center gap-2.5">
          <TrendingDown className="h-5 w-5 text-[#681332]" aria-hidden="true" />
          <h3 className="font-display text-base font-bold text-[#251C21]">
            {t("evidence.priceTitle")}
          </h3>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#F8F4EE] p-3.5">
            <span className="text-xs text-[#665860]">{t("investigation.results.originalPrice")}</span>
            <p className="tabular-nums mt-1 font-display text-xl font-bold text-[#251C21]">
              {typeof activeResult.originalPrice === "number"
                ? `₹${activeResult.originalPrice.toLocaleString("en-IN")}`
                : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F4EE] p-3.5">
            <span className="text-xs text-[#665860]">{t("investigation.results.advertisedPrice")}</span>
            <p className="tabular-nums mt-1 font-display text-xl font-bold text-[#681332]">
              {typeof activeResult.advertisedPrice === "number"
                ? `₹${activeResult.advertisedPrice.toLocaleString("en-IN")}`
                : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F4EE] p-3.5">
            <span className="text-xs text-[#665860]">{t("investigation.results.discount")}</span>
            <p className="tabular-nums mt-1 font-display text-xl font-bold text-[#915B00]">
              {typeof activeResult.advertisedDiscountPct === "number"
                ? `${activeResult.advertisedDiscountPct}%`
                : "—"}
            </p>
          </div>
        </div>

        <div className="mt-5">
          {activeResult.priceHistory && activeResult.priceHistory.length >= 2 ? (
            <Suspense fallback={<p className="text-xs text-[#665860]">{t("states.loading")}</p>}>
              <PriceHistoryChart data={activeResult.priceHistory} />
            </Suspense>
          ) : (
            <p className="rounded-xl border border-[#E5D9DD] bg-[#F8F4EE] px-4 py-3 text-xs leading-relaxed text-[#665860]">
              {t("evidence.priceUnavailable")}
            </p>
          )}
          <p className="mt-2.5 text-xs text-[#665860]">{t("evidence.fakeDiscountNote")}</p>
        </div>
      </Card>

      {/* Consumer Review Analysis */}
      <Card className="p-5">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-5 w-5 text-[#681332]" aria-hidden="true" />
          <h3 className="font-display text-base font-bold text-[#251C21]">
            {t("evidence.reviewsTitle")}
          </h3>
        </div>
        <p className="mt-1 text-xs text-[#665860]">{t("evidence.reviewsDisclaimer")}</p>

        {activeResult.reviewSummary ? (
          <div className="mt-4 grid gap-5 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <Suspense fallback={<p className="text-xs text-[#665860]">{t("states.loading")}</p>}>
                <SentimentChart
                  positivePct={activeResult.reviewSummary.positivePct}
                  neutralPct={activeResult.reviewSummary.neutralPct}
                  negativePct={activeResult.reviewSummary.negativePct}
                  labels={{
                    positive: t("evidence.positive"),
                    neutral: t("evidence.neutral"),
                    negative: t("evidence.negative"),
                  }}
                />
              </Suspense>
              <p className="mt-1 text-center text-xs font-medium text-[#665860]">
                {t("evidence.reviewCount", { count: activeResult.reviewSummary.totalReviews })}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-xl bg-[#EAF5EE]/65 p-3.5">
                <h4 className="text-xs font-bold text-[#1D6F42]">{t("reviews.positive")}</h4>
                <ul className="mt-2 space-y-1 text-xs text-[#251C21]">
                  {activeResult.reviewSummary.positiveHighlights.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-[#FCEBEC]/65 p-3.5">
                <h4 className="text-xs font-bold text-[#A32028]">{t("reviews.complaints")}</h4>
                <ul className="mt-2 space-y-1 text-xs text-[#251C21]">
                  {activeResult.reviewSummary.commonComplaints.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-[#E5D9DD] bg-[#F8F4EE] px-4 py-3 text-xs leading-relaxed text-[#665860]">
            {t("evidence.reviewsUnavailable")}
          </p>
        )}
      </Card>

      <div className="flex flex-wrap gap-2.5">
        <Link
          to="/app/psychology"
          className={cn(buttonVariants({ variant: "primary", size: "sm" }))}
        >
          {t("investigation.results.openPsychology")}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          to="/app/emotional-appeal"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          {t("investigation.results.openEmotional")}
        </Link>
      </div>
    </div>
  );
}

export default EvidenceLookupPage;
