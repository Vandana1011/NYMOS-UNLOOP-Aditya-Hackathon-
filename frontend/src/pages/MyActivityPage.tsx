import { lazy, Suspense, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { StateFeedback } from "@/components/common/StateFeedback";
import { Card } from "@/components/ui/Card";
import { useUserData } from "@/context/UserDataContext";
import { cn } from "@/lib/utils";

const TechniqueBarChart = lazy(() =>
  import("@/components/charts/ActivityCharts").then((m) => ({ default: m.TechniqueBarChart }))
);
const CategoryDonutChart = lazy(() =>
  import("@/components/charts/ActivityCharts").then((m) => ({ default: m.CategoryDonutChart }))
);
const InfluenceTrendLineChart = lazy(() =>
  import("@/components/charts/ActivityCharts").then((m) => ({
    default: m.InfluenceTrendLineChart,
  }))
);

export function MyActivityPage() {
  const { t } = useTranslation();
  const { savedReports, diaryEntries } = useUserData();
  const [range, setRange] = useState<"weekly" | "monthly">("weekly");

  const windowDays = range === "weekly" ? 7 : 30;

  const { filteredReports, filteredDiary } = useMemo(() => {
    const cutoff = Date.now() - windowDays * 24 * 60 * 60 * 1000;
    return {
      filteredReports: savedReports.filter((r) => new Date(r.savedAt).getTime() >= cutoff),
      filteredDiary: diaryEntries.filter((d) => new Date(d.loggedAt).getTime() >= cutoff),
    };
  }, [savedReports, diaryEntries, windowDays]);

  const totalInvestigations = filteredReports.length;
  const highInfluenceCount = filteredReports.filter(
    (r) => typeof r.result.influenceScore === "number" && r.result.influenceScore > 70
  ).length;

  const productCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of filteredDiary) {
      const name = d.productName.trim();
      if (!name) continue;
      map.set(name, (map.get(name) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [filteredDiary]);

  const repeatedExposures = productCounts.filter(([, count]) => count >= 2).length;

  const techniqueData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of filteredReports) {
      for (const tech of r.result.persuasionTechniques) {
        if (tech.detected) {
          counts.set(tech.id, (counts.get(tech.id) ?? 0) + 1);
        }
      }
    }
    return Array.from(counts.entries()).map(([id, count]) => ({
      name: t(`psychology.techniques.${id}`).split(" ")[0],
      count,
    }));
  }, [filteredReports, t]);

  const categoryData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of filteredReports) {
      const cat = r.result.category || "General";
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredReports]);

  const trendData = useMemo(
    () =>
      filteredReports
        .slice()
        .reverse()
        .map((r) => ({
          label: new Date(r.savedAt).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          }),
          score: r.result.influenceScore ?? 0,
        })),
    [filteredReports]
  );

  const hasAnyData = totalInvestigations > 0 || filteredDiary.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
            {t("activity.title")}
          </h2>
          <p className="mt-1 text-sm text-[#665860]">{t("activity.subtitle")}</p>
        </div>

        <div className="inline-flex rounded-xl bg-[#F3ECE3] p-1">
          {(["weekly", "monthly"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              className={cn(
                "min-h-8 rounded-lg px-3.5 text-xs font-semibold transition-colors",
                range === key
                  ? "bg-white text-[#681332] shadow-sm"
                  : "text-[#665860] hover:text-[#251C21]"
              )}
            >
              {t(`activity.${key}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Compact statistics cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#665860]">{t("activity.totalInvestigations")}</p>
          <p className="tabular-nums mt-1 font-display text-3xl font-extrabold text-[#251C21]">
            {totalInvestigations}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#665860]">{t("activity.highInfluence")}</p>
          <p className="tabular-nums mt-1 font-display text-3xl font-extrabold text-[#A32028]">
            {highInfluenceCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#665860]">{t("activity.repeatedExposures")}</p>
          <p className="tabular-nums mt-1 font-display text-3xl font-extrabold text-[#915B00]">
            {repeatedExposures}
          </p>
        </Card>
      </div>

      {!hasAnyData ? (
        <StateFeedback
          kind="empty"
          title={t("activity.emptyTitle")}
          message={t("activity.emptyBody")}
        />
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-5">
              <h3 className="font-display text-sm font-bold text-[#251C21]">
                {t("activity.topTechniques")}
              </h3>
              <Suspense fallback={<p className="mt-4 text-xs text-[#665860]">{t("states.loading")}</p>}>
                <TechniqueBarChart data={techniqueData} />
              </Suspense>
            </Card>
            <Card className="p-5">
              <h3 className="font-display text-sm font-bold text-[#251C21]">
                {t("activity.categoryDist")}
              </h3>
              <Suspense fallback={<p className="mt-4 text-xs text-[#665860]">{t("states.loading")}</p>}>
                <CategoryDonutChart data={categoryData} />
              </Suspense>
            </Card>
          </div>

          {trendData.length > 0 && (
            <Card className="p-5">
              <h3 className="font-display text-sm font-bold text-[#251C21]">
                {t("activity.weeklyTrend")}
              </h3>
              <Suspense fallback={<p className="mt-4 text-xs text-[#665860]">{t("states.loading")}</p>}>
                <InfluenceTrendLineChart data={trendData} />
              </Suspense>
            </Card>
          )}

          {productCounts.length > 0 && (
            <Card className="p-5">
              <h3 className="font-display text-sm font-bold text-[#251C21]">
                {t("activity.frequentProducts")}
              </h3>
              <ul className="mt-3 divide-y divide-[#E5D9DD] text-sm">
                {productCounts.slice(0, 5).map(([name, count]) => (
                  <li key={name} className="flex items-center justify-between py-2">
                    <span className="truncate text-[#251C21]">{name}</span>
                    <span className="tabular-nums text-xs font-semibold text-[#681332]">
                      {count}×
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

export default MyActivityPage;
