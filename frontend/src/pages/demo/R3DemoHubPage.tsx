import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Repeat2,
  ShieldCheck,
} from "lucide-react";
import { PauseModal } from "@/components/common/PauseModal";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const CRITERIA = [
  {
    num: "1",
    title: "Trusted source lookup (FSSAI, CDSCO, ASCI)",
    desc: "Shows at least 1 cited official source or explicit 'No evidence found' — never guessing.",
    to: "/demo/r3/evidence",
    cta: "Open Evidence Lookup",
    icon: ShieldCheck,
  },
  {
    num: "2",
    title: "Ad logging & repeated exposure counter",
    desc: "Users log ads they see; repeated appearances of the same product are counted and highlighted.",
    to: "/demo/r3/diary",
    cta: "Open Influence Diary",
    icon: Repeat2,
  },
  {
    num: "3",
    title: "Pause Before You Buy reminder (> 70)",
    desc: "Automatically fires a calm reflection reminder & Quick Check modal when influence score exceeds 70.",
    to: "/demo/r3/diary",
    cta: "Test in Diary",
    icon: AlertTriangle,
  },
  {
    num: "4",
    title: "Weekly summary of top techniques",
    desc: "Charts the persuasion techniques the user encountered most frequently over the past 7 days.",
    to: "/demo/r3/diary",
    cta: "View Weekly Chart",
    icon: BarChart3,
  },
];

export function R3DemoHubPage() {
  const [testScore, setTestScore] = useState(74);
  const [modalOpen, setModalOpen] = useState(false);
  const triggersPause = testScore > 70;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21] sm:text-3xl">
          R3: Evidence Lookup & Influence Diary — Interactive Sample Pages
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#665860]">
          Public walkthrough pages demonstrating all four R3 acceptance criteria so you can check
          a claim against trusted sources, test the &gt;70 pause reminder, and explore the weekly
          diary summary without logging in.
        </p>
      </div>

      {/* 4 Done-When Criteria Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {CRITERIA.map(({ num, title, desc, to, cta, icon: Icon }) => (
          <Card key={num} className="flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5E8ED] text-[#681332]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <Badge tone="supported">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Criterion {num}
                </Badge>
              </div>
              <h2 className="mt-3 font-display text-base font-bold text-[#251C21]">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#3B3036]">{desc}</p>
            </div>
            <div className="mt-4">
              <Link to={to} className={buttonVariants({ variant: "outline", size: "sm" })}>
                {cta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Card>
        ))}
      </div>

      {/* Interactive Score > 70 Pause Threshold Tester */}
      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-lg">
            <h2 className="font-display text-lg font-extrabold text-[#251C21]">
              Live Check: “Pause Before You Buy” Threshold (Score &gt; 70)
            </h2>
            <p className="mt-1 text-sm text-[#665860]">
              Slide the sample influence score below or above 70 to see how UNLOOP switches
              between a calm status and the Pause Before You Buy reminder.
            </p>
          </div>
          <span
            className={cn(
              "tabular-nums rounded-2xl px-4 py-2 font-display text-2xl font-extrabold",
              triggersPause
                ? "bg-[#FCEBEC] text-[#A32028]"
                : "bg-[#EAF5EE] text-[#1D6F42]"
            )}
          >
            {testScore} / 100
          </span>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          value={testScore}
          onChange={(e) => setTestScore(Number(e.target.value))}
          aria-label="Test influence score threshold"
          className="mt-4 w-full accent-[#681332]"
        />

        <div className="mt-4">
          {triggersPause ? (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E9CFA0] bg-[#FCF4E2] px-4 py-3 text-sm text-[#915B00]"
            >
              <span className="inline-flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Reminder triggered! Score is above 70 — Pause before you buy.
              </span>
              <Button variant="outline" size="sm" onClick={() => setModalOpen(true)}>
                Open Pause Modal
              </Button>
            </div>
          ) : (
            <div className="rounded-xl border border-[#B7DEC6] bg-[#EAF5EE] px-4 py-3 text-sm font-medium text-[#1D6F42]">
              No pause reminder (score is 70 or below). Still verify claims and prices before
              deciding.
            </div>
          )}
        </div>
      </Card>

      {/* Primary Demo CTA pair */}
      <div className="flex flex-wrap gap-3">
        <Link to="/demo/r3/evidence" className={buttonVariants({ variant: "primary", size: "lg" })}>
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Check a Claim Against Sources
        </Link>
        <Link to="/demo/r3/diary" className={buttonVariants({ variant: "secondary", size: "lg" })}>
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          View Weekly Diary Summary
        </Link>
      </div>

      <PauseModal open={modalOpen} onClose={() => setModalOpen(false)} defaultPrice={1499} />
    </div>
  );
}

export default R3DemoHubPage;
