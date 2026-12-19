import { useMemo, useState, type FormEvent } from "react";
import { AlertTriangle, BookOpen, Plus, Repeat2, ShieldCheck, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { StateFeedback } from "@/components/common/StateFeedback";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useInvestigation } from "@/context/InvestigationContext";
import { useUserData } from "@/context/UserDataContext";

export function InfluenceDiaryPage() {
  const { t } = useTranslation();
  const { activeResult } = useInvestigation();
  const { diaryEntries, addDiaryEntry, logInvestigationToDiary, deleteDiaryEntry, clearDiary } =
    useUserData();

  const [showManual, setShowManual] = useState(false);
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("");
  const [score, setScore] = useState("");
  const [notes, setNotes] = useState("");

  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState<"all" | "7" | "30">("all");

  const categories = useMemo(
    () => Array.from(new Set(diaryEntries.map((e) => e.category).filter(Boolean))),
    [diaryEntries]
  );

  const exposureCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of diaryEntries) {
      const key = entry.productName.trim().toLowerCase();
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [diaryEntries]);

  const repeatedProducts = useMemo(
    () => Array.from(exposureCounts.entries()).filter(([, count]) => count >= 2),
    [exposureCounts]
  );

  const filtered = useMemo(() => {
    const now = Date.now();
    return diaryEntries.filter((entry) => {
      if (categoryFilter !== "all" && entry.category !== categoryFilter) return false;
      if (dateFilter !== "all") {
        const diffDays = (now - new Date(entry.loggedAt).getTime()) / (1000 * 60 * 60 * 24);
        if (diffDays > Number(dateFilter)) return false;
      }
      return true;
    });
  }, [diaryEntries, categoryFilter, dateFilter]);

  const handleManualSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!productName.trim()) return;
    const numericScore = score ? Math.max(0, Math.min(100, Number(score))) : undefined;
    addDiaryEntry({
      productName: productName.trim(),
      category: category.trim() || "General",
      influenceScore: Number.isFinite(numericScore) ? numericScore : undefined,
      techniques: [],
      notes: notes.trim() || undefined,
    });
    setProductName("");
    setCategory("");
    setScore("");
    setNotes("");
    setShowManual(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
            {t("diary.title")}
          </h2>
          <p className="mt-1 text-sm text-[#665860]">{t("diary.subtitle")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {activeResult && (
            <Button size="sm" onClick={() => logInvestigationToDiary(activeResult)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t("diary.logActive")}
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => setShowManual((prev) => !prev)}>
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            {t("diary.manualToggle")}
          </Button>
        </div>
      </div>

      {/* Explicit privacy guarantee */}
      <p className="flex items-start gap-2 rounded-xl border border-[#E5D9DD] bg-white px-4 py-2.5 text-xs text-[#3B3036]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#681332]" aria-hidden="true" />
        <span>{t("diary.privacyNote")}</span>
      </p>

      {/* Manual entry form */}
      {showManual && (
        <Card className="p-5">
          <form onSubmit={handleManualSubmit} className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="diary-product" className="mb-1 block text-xs font-medium text-[#251C21]">
                {t("diary.productName")}
              </label>
              <Input
                id="diary-product"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="diary-category" className="mb-1 block text-xs font-medium text-[#251C21]">
                {t("diary.category")}
              </label>
              <Input
                id="diary-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Skincare, Electronics…"
              />
            </div>
            <div>
              <label htmlFor="diary-score" className="mb-1 block text-xs font-medium text-[#251C21]">
                {t("diary.scoreOptional")}
              </label>
              <Input
                id="diary-score"
                type="number"
                min="0"
                max="100"
                value={score}
                onChange={(e) => setScore(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="diary-notes" className="mb-1 block text-xs font-medium text-[#251C21]">
                {t("diary.notes")}
              </label>
              <Input
                id="diary-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowManual(false)}>
                {t("auth.forgotPasswordCancel")}
              </Button>
              <Button type="submit" size="sm">
                {t("diary.addEntry")}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Repeated exposure alerts */}
      {repeatedProducts.length > 0 && (
        <div className="space-y-2">
          {repeatedProducts.map(([name, count]) => (
            <div
              key={name}
              role="status"
              className="flex items-center justify-between gap-3 rounded-xl border border-[#E9CFA0] bg-[#FCF4E2] px-4 py-2.5 text-sm text-[#915B00]"
            >
              <span className="inline-flex items-center gap-2 font-medium capitalize">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {name}
              </span>
              <Badge tone="verify">{t("diary.repeatAlert", { count })}</Badge>
            </div>
          ))}
        </div>
      )}

      {/* Filters & clear control */}
      {diaryEntries.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label={t("diary.filterCategory")}
              className="min-h-9 rounded-[10px] border border-[#D3BFC6] bg-white px-3 text-xs font-medium text-[#251C21]"
            >
              <option value="all">{t("diary.filterCategory")}</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as "all" | "7" | "30")}
              aria-label={t("diary.filterDate")}
              className="min-h-9 rounded-[10px] border border-[#D3BFC6] bg-white px-3 text-xs font-medium text-[#251C21]"
            >
              <option value="all">{t("diary.allDates")}</option>
              <option value="7">{t("diary.last7Days")}</option>
              <option value="30">{t("diary.last30Days")}</option>
            </select>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-[#A32028]"
            onClick={() => {
              if (window.confirm(t("diary.confirmClear"))) clearDiary();
            }}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {t("diary.clearAll")}
          </Button>
        </div>
      )}

      {/* Vertical timeline with repeated exposure visual connectors */}
      {filtered.length === 0 ? (
        <StateFeedback
          kind="empty"
          title={t("diary.emptyTitle")}
          message={t("diary.emptyBody")}
        />
      ) : (
        <ol className="relative space-y-4 border-l-2 border-[#E3C1CE] pl-5">
          {filtered.map((entry) => {
            const count = exposureCounts.get(entry.productName.trim().toLowerCase()) ?? 1;
            const isRepeat = count >= 2;
            return (
              <li key={entry.id} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute top-5 -left-[27px] h-3.5 w-3.5 rounded-full border-2 border-white ${
                    isRepeat ? "bg-[#915B00]" : "bg-[#681332]"
                  }`}
                />
                <Card className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-sm font-bold text-[#251C21]">
                          {entry.productName}
                        </h3>
                        {isRepeat && (
                          <Badge tone="verify">
                            <Repeat2 className="h-3 w-3" aria-hidden="true" />
                            {t("diary.exposuresCount", { count })}
                          </Badge>
                        )}
                        {entry.isDemo && <Badge tone="neutral">Demo</Badge>}
                      </div>
                      <p className="mt-0.5 text-xs text-[#665860]">
                        {entry.category} · {new Date(entry.loggedAt).toLocaleString()}
                      </p>
                      {entry.notes && (
                        <p className="mt-2 text-xs text-[#3B3036]">{entry.notes}</p>
                      )}
                      {entry.techniques.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {entry.techniques.map((tech) => (
                            <Badge key={tech} tone="brand">
                              {t(`psychology.techniques.${tech}`)}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {typeof entry.influenceScore === "number" && (
                        <span className="tabular-nums rounded-lg bg-[#F5E8ED] px-2.5 py-1 text-xs font-bold text-[#681332]">
                          {entry.influenceScore}/100
                        </span>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t("diary.deleteEntry")}
                        onClick={() => deleteDiaryEntry(entry.id)}
                        className="h-8 w-8 text-[#665860] hover:text-[#A32028]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

export default InfluenceDiaryPage;
