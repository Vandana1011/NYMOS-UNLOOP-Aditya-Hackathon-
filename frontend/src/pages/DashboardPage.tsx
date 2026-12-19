import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  FileSearch,
  Lightbulb,
  Link2,
  Scale,
  SearchCheck,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useUserData } from "@/context/UserDataContext";

const PILLARS = [
  { key: "understand", icon: Eye },
  { key: "investigate", icon: FileSearch },
  { key: "connect", icon: Link2 },
  { key: "decide", icon: Scale },
] as const;

/**
 * Module 14 — Dashboard (LAST main module in sidebar order).
 * First-time users see honest zero statistics and empty states,
 * never fabricated activity.
 */
export function DashboardPage() {
  const { t } = useTranslation();
  const { savedReports, diaryEntries } = useUserData();

  const stats = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const highInfluence = savedReports.filter(
      (r) => typeof r.result.influenceScore === "number" && r.result.influenceScore > 70
    ).length;

    const counts = new Map<string, number>();
    for (const d of diaryEntries) {
      const key = d.productName.trim().toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const repeated = Array.from(counts.entries()).filter(([, c]) => c >= 2);
    const weeklyReports = savedReports.filter((r) => new Date(r.savedAt).getTime() >= weekAgo).length;

    return {
      total: savedReports.length,
      highInfluence,
      repeatedAlerts: repeated,
      weeklyReports,
    };
  }, [savedReports, diaryEntries]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
            {t("dashboard.title")}
          </h2>
          <p className="mt-1 text-sm text-[#665860]">{t("dashboard.subtitle")}</p>
        </div>
        <Link to="/app/investigation" className={buttonVariants({ variant: "primary" })}>
          <SearchCheck className="h-4 w-4" aria-hidden="true" />
          {t("dashboard.quickStart")}
        </Link>
      </div>

      {/* Zero-safe overview statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#665860]">{t("dashboard.totalInvestigations")}</p>
          <p className="tabular-nums mt-1 font-display text-3xl font-extrabold text-[#251C21]">
            {stats.total}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#665860]">{t("dashboard.highInfluence")}</p>
          <p className="tabular-nums mt-1 font-display text-3xl font-extrabold text-[#A32028]">
            {stats.highInfluence}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#665860]">{t("dashboard.repeatedExposures")}</p>
          <p className="tabular-nums mt-1 font-display text-3xl font-extrabold text-[#915B00]">
            {stats.repeatedAlerts.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#665860]">{t("dashboard.savedReports")}</p>
          <p className="tabular-nums mt-1 font-display text-3xl font-extrabold text-[#681332]">
            {savedReports.length}
          </p>
        </Card>
      </div>

      {/* Recent investigations & repeated alerts */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-[#251C21]">
              {t("dashboard.recentTitle")}
            </h3>
            <Link to="/app/reports" className="text-xs font-semibold text-[#681332] hover:underline">
              {t("workspace.nav.reports")}
            </Link>
          </div>
          {savedReports.length === 0 ? (
            <p className="mt-3 text-sm text-[#665860]">{t("dashboard.recentEmpty")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-[#E5D9DD]">
              {savedReports.slice(0, 4).map((rec) => (
                <li key={rec.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <Link
                      to={`/app/reports/${rec.id}`}
                      className="truncate text-sm font-semibold text-[#251C21] hover:text-[#681332] hover:underline"
                    >
                      {rec.result.productName || t("results.title")}
                    </Link>
                    <p className="text-xs text-[#665860]">
                      {new Date(rec.savedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge tone="brand">
                    {typeof rec.result.influenceScore === "number"
                      ? `${rec.result.influenceScore}/100`
                      : "—"}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5 lg:col-span-5">
          <h3 className="font-display text-base font-bold text-[#251C21]">
            {t("dashboard.alertsTitle")}
          </h3>
          {stats.repeatedAlerts.length === 0 ? (
            <p className="mt-3 text-sm text-[#665860]">{t("dashboard.alertsEmpty")}</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {stats.repeatedAlerts.slice(0, 4).map(([name, count]) => (
                <li
                  key={name}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#FCF4E2] px-3 py-2 text-xs text-[#915B00]"
                >
                  <span className="inline-flex items-center gap-1.5 font-semibold capitalize">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    {name}
                  </span>
                  <span className="tabular-nums font-bold">{count}×</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Awareness tip */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#E3C1CE] bg-[#F5E8ED]/60 p-4">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[#681332]" aria-hidden="true" />
        <div>
          <p className="font-display text-sm font-bold text-[#681332]">
            {t("dashboard.awarenessTipTitle")}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#3B3036]">
            {t("dashboard.awarenessTipBody")}
          </p>
        </div>
      </div>

      {/* Four core pillars */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map(({ key, icon: Icon }) => (
          <Card key={key} className="p-4">
            <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EED6DF]/75 text-[#681332]">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <h3 className="font-display text-sm font-bold text-[#251C21]">
              {t(`publicHome.pillars.${key}.title`)}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#665860]">
              {t(`publicHome.pillars.${key}.description`)}
            </p>
          </Card>
        ))}
      </div>

      <div className="flex justify-end">
        <Link to="/app/activity" className={buttonVariants({ variant: "outline", size: "sm" })}>
          {t("workspace.nav.activity")}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export default DashboardPage;
