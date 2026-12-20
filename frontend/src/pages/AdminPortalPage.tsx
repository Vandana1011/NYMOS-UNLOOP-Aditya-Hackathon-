import { useState } from "react";
import { Activity, BarChart3, CheckSquare, FileSearch, ShieldAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { isBackendConfigured } from "@/services/apiClient";
import { cn } from "@/lib/utils";

type AdminTab = "overview" | "evaluation" | "audit" | "performance";

/**
 * Module 15 — Separate Protected Admin Portal.
 * Strictly NEVER fabricates accuracy, macro-F1 scores, audit logs, or system metrics.
 */
export function AdminPortalPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [auditQuery, setAuditQuery] = useState("");
  const backendReady = isBackendConfigured();

  const tabs: { id: AdminTab; labelKey: string; icon: typeof Activity }[] = [
    { id: "overview", labelKey: "admin.navOverview", icon: Activity },
    { id: "evaluation", labelKey: "admin.navEvaluation", icon: BarChart3 },
    { id: "audit", labelKey: "admin.navAudit", icon: FileSearch },
    { id: "performance", labelKey: "admin.navPerformance", icon: ShieldAlert },
  ];

  return (
    <div className="space-y-6">
      {!backendReady && (
        <div
          role="status"
          className="rounded-2xl border border-[#E9CFA0] bg-[#FCF4E2] px-4 py-3.5 text-sm text-[#915B00]"
        >
          <p className="font-display font-bold">{t("admin.notConnectedTitle")}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#7A4D00]">
            {t("admin.notConnectedBody")}
          </p>
        </div>
      )}

      {/* Admin navigation tabs */}
      <div role="tablist" className="flex flex-wrap gap-2">
        {tabs.map(({ id, labelKey, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              "inline-flex min-h-10 items-center gap-2 rounded-[10px] border px-4 text-sm font-semibold transition-colors",
              tab === id
                ? "border-[#681332] bg-[#681332] text-white"
                : "border-[#E5D9DD] bg-white text-[#3B3036] hover:border-[#B85C7C]"
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {t(labelKey)}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-xs font-medium text-[#665860]">Total investigations</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#251C21]">—</p>
            <p className="mt-1 text-xs text-[#665860]">{t("admin.awaitingData")}</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-medium text-[#665860]">API service status</p>
            <Badge tone={backendReady ? "supported" : "verify"} className="mt-2">
              {backendReady ? "Configured" : "Not configured"}
            </Badge>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-medium text-[#665860]">Held-out macro-F1</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#251C21]">—</p>
            <p className="mt-1 text-xs text-[#665860]">{t("admin.awaitingData")}</p>
          </Card>
        </div>
      )}

      {tab === "evaluation" && (
        <Card className="space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-[#251C21]">
            {t("admin.datasetReqTitle")}
          </h2>
          <ul className="space-y-2 text-sm text-[#3B3036]">
            {["datasetReq1", "datasetReq2", "datasetReq3", "datasetReq4"].map((key) => (
              <li key={key} className="flex items-start gap-2">
                <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#681332]" aria-hidden="true" />
                <span>{t(`admin.${key}`)}</span>
              </li>
            ))}
          </ul>
          <div className="grid gap-3 border-t border-[#E5D9DD] pt-4 sm:grid-cols-4">
            {["Dataset size", "Held-out split", "Macro-F1", "Precision / Recall"].map((label) => (
              <div key={label} className="rounded-xl bg-[#F8F4EE] p-3">
                <p className="text-xs text-[#665860]">{label}</p>
                <p className="mt-1 font-display text-xl font-bold text-[#251C21]">—</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#665860]">{t("admin.awaitingData")}</p>
        </Card>
      )}

      {tab === "audit" && (
        <Card className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#665860]">{t("admin.auditPrivacyNote")}</p>
            <Input
              value={auditQuery}
              onChange={(e) => setAuditQuery(e.target.value)}
              placeholder={t("admin.searchAudit")}
              className="max-w-xs"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5D9DD] text-[#665860]">
                  <th className="py-2 pr-4 font-semibold">User ID</th>
                  <th className="py-2 pr-4 font-semibold">Timestamp</th>
                  <th className="py-2 pr-4 font-semibold">Action</th>
                  <th className="py-2 pr-4 font-semibold">Role</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#665860]">
                    {t("admin.awaitingData")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "performance" && (
        <Card className="space-y-4 p-6">
          <Badge tone="brand">{t("admin.perfTarget")}</Badge>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              "Report generation time",
              "Rate-limit events (429)",
              "Error statistics",
              "Test coverage",
              "Integration test status",
              "API uptime",
            ].map((metric) => (
              <div key={metric} className="rounded-xl bg-[#F8F4EE] p-3.5">
                <p className="text-xs text-[#665860]">{metric}</p>
                <p className="mt-1 font-display text-lg font-bold text-[#251C21]">—</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#665860]">{t("admin.awaitingData")}</p>
        </Card>
      )}
    </div>
  );
}

export default AdminPortalPage;
