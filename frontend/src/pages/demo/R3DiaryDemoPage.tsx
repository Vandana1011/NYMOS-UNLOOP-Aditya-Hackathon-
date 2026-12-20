import { lazy, Suspense, useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Bell,
  Plus,
  Repeat2,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { PauseModal } from "@/components/common/PauseModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { buildR3SampleDiary } from "@/mocks/r3-demo-data";
import { cn } from "@/lib/utils";
import type { DiaryEntry } from "@/types/workspace";

const TechniqueBarChart = lazy(() =>
  import("@/components/charts/ActivityCharts").then((m) => ({ default: m.TechniqueBarChart }))
);

const TECHNIQUE_OPTIONS = [
  { id: "urgency", label: "Urgency" },
  { id: "scarcity", label: "Scarcity" },
  { id: "fomo", label: "FOMO" },
  { id: "social_proof", label: "Social Proof" },
  { id: "emotional_appeal", label: "Emotional Appeal" },
  { id: "fake_discount", label: "Fake Discount" },
];

export function R3DiaryDemoPage() {
  const [entries, setEntries] = useState<DiaryEntry[]>(() => buildR3SampleDiary());
  const [productName, setProductName] = useState("Glow Botanical Serum");
  const [category, setCategory] = useState("Skincare");
  const [score, setScore] = useState(78);
  const [selectedTechs, setSelectedTechs] = useState<string[]>(["urgency", "fomo"]);
  const [lastPauseTrigger, setLastPauseTrigger] = useState<{
    product: string;
    score: number;
  } | null>(null);
  const [pauseModalOpen, setPauseModalOpen] = useState(false);

  const exposureCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of entries) {
      const key = item.productName.trim().toLowerCase();
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [entries]);

  const repeatedProducts = useMemo(
    () =>
      Array.from(exposureCounts.entries())
        .filter(([, count]) => count >= 2)
        .sort((a, b) => b[1] - a[1]),
    [exposureCounts]
  );

  // Weekly Summary — entries within last 7 days
  const weeklyData = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = entries.filter((e) => new Date(e.loggedAt).getTime() >= weekAgo);
    const techCounts = new Map<string, number>();
    for (const e of recent) {
      for (const tech of e.techniques) {
        techCounts.set(tech, (techCounts.get(tech) ?? 0) + 1);
      }
    }
    const barData = Array.from(techCounts.entries())
      .map(([id, count]) => ({
        name: TECHNIQUE_OPTIONS.find((t) => t.id === id)?.label || id,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    const highCount = recent.filter(
      (e) => typeof e.influenceScore === "number" && e.influenceScore > 70
    ).length;

    return { total: recent.length, highCount, barData };
  }, [entries]);

  const toggleTech = (id: string) => {
    setSelectedTechs((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLogAd = (event: FormEvent) => {
    event.preventDefault();
    if (!productName.trim()) return;
    const record: DiaryEntry = {
      id: `r3-live-${Date.now()}`,
      productName: productName.trim(),
      category: category.trim() || "General",
      loggedAt: new Date().toISOString(),
      influenceScore: score,
      techniques: selectedTechs,
      notes: "Added interactively during R3 demo.",
      isDemo: true,
    };
    setEntries((prev) => [record, ...prev]);

    // Automatic Pause Before You Buy trigger strictly above 70
    if (score > 70) {
      setLastPauseTrigger({ product: record.productName, score });
      setPauseModalOpen(true);
    } else {
      setLastPauseTrigger(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21] sm:text-3xl">
            Influence Diary & Weekly Summary
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#665860]">
            Voluntarily logged ads reveal repeated product exposures, trigger a{" "}
            <strong className="text-[#251C21]">“Pause Before You Buy”</strong> reminder when the
            influence score exceeds <strong>70</strong>, and summarize the week’s top persuasion
            techniques.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setEntries(buildR3SampleDiary());
            setLastPauseTrigger(null);
          }}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset sample log
        </Button>
      </div>

      {/* Live Pause Before You Buy Notification Alert */}
      {lastPauseTrigger && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9CFA0] bg-[#FCF4E2] px-4 py-3.5 text-[#915B00]"
        >
          <div className="flex items-start gap-2.5">
            <Bell className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-display text-sm font-bold">
                Pause before you buy — Influence score {lastPauseTrigger.score}/100 (&gt; 70)
              </p>
              <p className="mt-0.5 text-xs text-[#7A4D00]">
                Triggered after logging <strong>{lastPauseTrigger.product}</strong>. Take a calm
                moment to verify claims and compare prices before acting.
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => setPauseModalOpen(true)}>
            Open Quick Check
          </Button>
        </div>
      )}

      {/* Weekly Summary Section */}
      <section className="grid gap-5 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#251C21]">
                Weekly Summary — Top Techniques Exposed
              </h2>
              <p className="text-xs text-[#665860]">
                Calculated live from the last 7 days of logged ads ({weeklyData.total} total)
              </p>
            </div>
            <Badge tone="brand">Past 7 Days</Badge>
          </div>

          <div className="mt-4">
            <Suspense fallback={<p className="text-xs text-[#665860]">Loading chart…</p>}>
              <TechniqueBarChart data={weeklyData.barData} />
            </Suspense>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-4">
          <Card className="p-5">
            <p className="text-xs font-semibold text-[#665860]">Ads logged this week</p>
            <p className="tabular-nums mt-1 font-display text-3xl font-extrabold text-[#251C21]">
              {weeklyData.total}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-semibold text-[#665860]">
              High-influence reminders (&gt; 70)
            </p>
            <p className="tabular-nums mt-1 font-display text-3xl font-extrabold text-[#A32028]">
              {weeklyData.highCount}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-semibold text-[#665860]">Top technique this week</p>
            <p className="mt-1 font-display text-xl font-extrabold text-[#681332]">
              {weeklyData.barData[0]?.name || "—"}
            </p>
            {weeklyData.barData[0] && (
              <p className="text-xs text-[#665860]">
                Seen {weeklyData.barData[0].count} times this week
              </p>
            )}
          </Card>
        </div>
      </section>

      {/* Repeated exposure alerts */}
      {repeatedProducts.length > 0 && (
        <Card className="p-5">
          <h2 className="font-display text-base font-bold text-[#251C21]">
            Repeated Product Exposure Alerts
          </h2>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {repeatedProducts.map(([name, count]) => (
              <div
                key={name}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E9CFA0] bg-[#FCF4E2]/75 px-3.5 py-2.5 text-sm text-[#915B00]"
              >
                <span className="inline-flex items-center gap-2 font-semibold capitalize">
                  <Repeat2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {name}
                </span>
                <Badge tone="verify">{count}× seen</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Interactive Log-an-Ad form */}
      <Card className="p-5">
        <h2 className="font-display text-base font-bold text-[#251C21]">
          Log an Ad (Try score &gt; 70 to trigger Pause reminder)
        </h2>
        <form onSubmit={handleLogAd} className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="demo-prod" className="mb-1 block text-xs font-medium text-[#251C21]">
              Product name
            </label>
            <Input
              id="demo-prod"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="demo-cat" className="mb-1 block text-xs font-medium text-[#251C21]">
              Category
            </label>
            <Input id="demo-cat" value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
          <div>
            <label htmlFor="demo-score" className="mb-1 flex justify-between text-xs font-medium text-[#251C21]">
              <span>Influence score</span>
              <span
                className={cn(
                  "tabular-nums font-bold",
                  score > 70 ? "text-[#A32028]" : "text-[#1D6F42]"
                )}
              >
                {score}/100 {score > 70 ? "(Triggers pause!)" : "(Calm)"}
              </span>
            </label>
            <input
              id="demo-score"
              type="range"
              min="0"
              max="100"
              value={score}
              onChange={(e) => setScore(Number(e.target.value))}
              className="mt-2 w-full accent-[#681332]"
            />
          </div>

          <div className="sm:col-span-3">
            <p className="mb-1.5 text-xs font-medium text-[#251C21]">Persuasion techniques</p>
            <div className="flex flex-wrap gap-1.5">
              {TECHNIQUE_OPTIONS.map((tech) => {
                const active = selectedTechs.includes(tech.id);
                return (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => toggleTech(tech.id)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                      active
                        ? "border-[#681332] bg-[#681332] text-white"
                        : "border-[#D3BFC6] bg-white text-[#3B3036] hover:border-[#B85C7C]"
                    )}
                  >
                    {tech.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-3">
            <Button type="submit" size="sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Log ad to Influence Diary
            </Button>
          </div>
        </form>
      </Card>

      {/* Exposure Timeline */}
      <div>
        <h2 className="mb-3 font-display text-lg font-bold text-[#251C21]">
          Exposure Timeline ({entries.length} ads)
        </h2>
        <ol className="relative space-y-3 border-l-2 border-[#E3C1CE] pl-5">
          {entries.map((entry) => {
            const count = exposureCounts.get(entry.productName.trim().toLowerCase()) ?? 1;
            const highScore = typeof entry.influenceScore === "number" && entry.influenceScore > 70;
            return (
              <li key={entry.id} className="relative">
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-5 -left-[27px] h-3.5 w-3.5 rounded-full border-2 border-white",
                    highScore ? "bg-[#A32028]" : count >= 2 ? "bg-[#915B00]" : "bg-[#681332]"
                  )}
                />
                <Card className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-sm font-bold text-[#251C21]">
                          {entry.productName}
                        </h3>
                        {count >= 2 && (
                          <Badge tone="verify">Repeated: {count}×</Badge>
                        )}
                        {highScore && (
                          <Badge tone="misleading">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            Pause &gt; 70
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#665860]">
                        {entry.category} · {new Date(entry.loggedAt).toLocaleString()}
                      </p>
                      {entry.notes && (
                        <p className="mt-1.5 text-xs text-[#3B3036]">{entry.notes}</p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {entry.techniques.map((id) => (
                          <Badge key={id} tone="brand">
                            {TECHNIQUE_OPTIONS.find((t) => t.id === id)?.label || id}
                          </Badge>
                        ))}
                      </div>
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
                        aria-label="Remove entry"
                        onClick={() =>
                          setEntries((prev) => prev.filter((item) => item.id !== entry.id))
                        }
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
      </div>

      <PauseModal
        open={pauseModalOpen}
        onClose={() => setPauseModalOpen(false)}
        defaultPrice={1499}
      />
    </div>
  );
}

export default R3DiaryDemoPage;
