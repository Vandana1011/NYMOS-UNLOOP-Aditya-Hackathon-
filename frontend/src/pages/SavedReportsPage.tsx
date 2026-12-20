import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Download,
  FileText,
  Image as ImageIcon,
  Search,
  Share2,
  Trash2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { StateFeedback } from "@/components/common/StateFeedback";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useInvestigation } from "@/context/InvestigationContext";
import { useUserData } from "@/context/UserDataContext";
import { exportReportSummaryPng, shareReportSummary } from "@/lib/reportExport";

export function SavedReportsPage() {
  const { t } = useTranslation();
  const { activeResult } = useInvestigation();
  const { savedReports, deleteReport } = useUserData();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const categories = useMemo(
    () =>
      Array.from(
        new Set(savedReports.map((r) => r.result.category).filter((v): v is string => Boolean(v)))
      ),
    [savedReports]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return savedReports.filter((item) => {
      if (categoryFilter !== "all" && item.result.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        (item.result.productName || "").toLowerCase().includes(q) ||
        (item.result.category || "").toLowerCase().includes(q)
      );
    });
  }, [savedReports, query, categoryFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
          {t("reports.title")}
        </h2>
        <p className="mt-1 text-sm text-[#665860]">{t("reports.subtitle")}</p>
      </div>

      {/* View Final Report before saving */}
      {activeResult && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3C1CE] bg-[#F5E8ED]/70 p-4">
          <div>
            <p className="font-display text-sm font-bold text-[#681332]">
              {t("reports.activeBannerTitle")}
            </p>
            <p className="text-xs text-[#3B3036]">
              {activeResult.productName || t("reports.activeBannerBody")}
            </p>
          </div>
          <Link
            to="/app/reports/current"
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            {t("reports.viewFinalReport")}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* Search & filter */}
      {savedReports.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#665860]"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("reports.searchPlaceholder")}
              className="pl-9"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label={t("diary.filterCategory")}
            className="min-h-11 rounded-[10px] border border-[#D3BFC6] bg-white px-3 text-sm text-[#251C21]"
          >
            <option value="all">{t("diary.filterCategory")}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      )}

      {filtered.length === 0 ? (
        <StateFeedback
          kind="empty"
          title={t("reports.emptyTitle")}
          message={t("reports.emptyBody")}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((record) => {
            const { result } = record;
            const supportedCount = result.claims.filter((c) => c.status === "supported").length;
            const misleadingCount = result.claims.filter(
              (c) => c.status === "likely_misleading"
            ).length;

            return (
              <Card key={record.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start gap-3">
                    {result.adPreviewUrl ? (
                      <img
                        src={result.adPreviewUrl}
                        alt={result.productName || "Report thumbnail"}
                        className="h-14 w-14 shrink-0 rounded-xl border border-[#E5D9DD] object-cover"
                      />
                    ) : (
                      <div className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F5E8ED] text-[#681332]">
                        <FileText className="h-6 w-6" aria-hidden="true" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-display text-base font-bold text-[#251C21]">
                        {result.productName || t("results.title")}
                      </h3>
                      <p className="text-xs text-[#665860]">
                        {result.category || "—"} ·{" "}
                        {new Date(record.savedAt).toLocaleDateString()}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {result.isDemo && <Badge tone="verify">Demo</Badge>}
                        <Badge tone="brand">
                          {typeof result.influenceScore === "number"
                            ? `${result.influenceScore}/100`
                            : "—"}
                        </Badge>
                        <Badge tone="supported">✓ {supportedCount}</Badge>
                        {misleadingCount > 0 && (
                          <Badge tone="misleading">! {misleadingCount}</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E5D9DD] pt-3">
                  <Link
                    to={`/app/reports/${record.id}`}
                    className={buttonVariants({ variant: "primary", size: "sm" })}
                  >
                    {t("reports.view")}
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportReportSummaryPng(result)}
                    aria-label={t("reports.exportImage")}
                  >
                    <ImageIcon className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Link
                    to={`/app/reports/${record.id}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                    aria-label={t("reports.downloadPdf")}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void shareReportSummary(result)}
                    aria-label={t("reports.share")}
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={t("reports.delete")}
                    onClick={() => {
                      if (window.confirm(t("reports.confirmDelete"))) {
                        deleteReport(record.id);
                      }
                    }}
                    className="ml-auto text-[#A32028]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SavedReportsPage;
