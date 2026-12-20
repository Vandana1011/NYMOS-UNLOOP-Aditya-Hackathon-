import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  Clock,
  HeartPulse,
  Hourglass,
  Info,
  Percent,
  Users,
  Zap,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { DemoBanner } from "@/components/common/DemoBanner";
import { StateFeedback } from "@/components/common/StateFeedback";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useInvestigation } from "@/context/InvestigationContext";
import { cn } from "@/lib/utils";
import type { PersuasionTechnique } from "@/types/investigation";

const TECHNIQUE_ICONS: Record<PersuasionTechnique["id"], typeof Clock> = {
  urgency: Clock,
  scarcity: Hourglass,
  fomo: Zap,
  social_proof: Users,
  emotional_appeal: HeartPulse,
  fake_discount: Percent,
};

function ScoreRing({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;
  const ringColor = clamped > 70 ? "#A32028" : clamped > 40 ? "#915B00" : "#1D6F42";

  return (
    <div className="relative inline-flex h-36 w-36 shrink-0 items-center justify-center">
      <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90" aria-hidden="true">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#EED6DF" strokeWidth="12" />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="tabular-nums font-display text-3xl font-extrabold text-[#251C21]">
          {clamped}
        </span>
        <span className="text-[11px] font-medium text-[#665860]">/ 100</span>
      </div>
    </div>
  );
}

export function PsychologyPage() {
  const { t } = useTranslation();
  const { activeResult } = useInvestigation();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!activeResult) {
    return (
      <div className="space-y-4">
        <StateFeedback
          kind="empty"
          title={t("psychology.noActiveTitle")}
          message={t("psychology.noActiveBody")}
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

  const score = activeResult.influenceScore ?? 0;
  const bandKey = score > 70 ? "high" : score > 40 ? "moderate" : "low";
  const detectedTechniques = activeResult.persuasionTechniques.filter((item) => item.detected);

  return (
    <div className="space-y-6">
      {activeResult.isDemo && <DemoBanner />}

      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
          {t("psychology.title")}
        </h2>
        <p className="mt-1 text-sm text-[#665860]">{t("psychology.subtitle")}</p>
      </div>

      {/* Psychological Influence ID summary */}
      <Card className="p-6">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <ScoreRing score={score} />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-lg font-extrabold text-[#251C21]">
              {t("psychology.scoreTitle")}
            </h3>
            <p className="mt-1 text-sm font-medium text-[#681332]">
              {t(`psychology.scoreBands.${bandKey}`)}
            </p>
            {detectedTechniques.length > 0 && (
              <div className="mt-3">
                <p className="mb-1.5 text-xs font-semibold text-[#665860]">
                  {t("psychology.contributingTitle")}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {detectedTechniques.map((tech) => (
                    <Badge key={tech.id} tone="brand">
                      {t(`psychology.techniques.${tech.id}`)}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#F8F4EE] px-3.5 py-2.5 text-xs text-[#665860]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#681332]" aria-hidden="true" />
              <span>{t("psychology.scoreDisclaimer")}</span>
            </p>
          </div>
        </div>
      </Card>

      {/* Six interactive persuasion technique cards */}
      <div>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-[#251C21]">
            {t("psychology.cardsTitle")}
          </h3>
          <p className="text-xs text-[#665860]">{t("psychology.expandHint")}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {activeResult.persuasionTechniques.map((tech) => {
            const Icon = TECHNIQUE_ICONS[tech.id];
            const isExpanded = expandedId === tech.id;

            return (
              <div
                key={tech.id}
                className={cn(
                  "rounded-2xl border bg-white transition-colors",
                  tech.detected ? "border-[#E3C1CE]" : "border-[#E5D9DD]"
                )}
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedId(isExpanded ? null : tech.id)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={cn(
                        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                        tech.detected
                          ? "bg-[#F5E8ED] text-[#681332]"
                          : "bg-[#F8F4EE] text-[#665860]"
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[#251C21]">
                        {t(`psychology.techniques.${tech.id}`)}
                      </p>
                      <Badge
                        tone={tech.detected ? "brand" : "neutral"}
                        className="mt-1"
                      >
                        {tech.detected
                          ? t("psychology.statusDetected")
                          : t("psychology.statusNotDetected")}
                      </Badge>
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-[#665860] transition-transform duration-200",
                      isExpanded && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                {isExpanded && (
                  <div className="border-t border-[#E5D9DD] px-4 pt-3 pb-4 text-sm">
                    <p className="text-xs leading-relaxed text-[#3B3036]">{tech.explanation}</p>

                    {tech.triggerWords.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs font-semibold text-[#251C21]">
                          {t("psychology.triggerEvidence")}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {tech.triggerWords.map((word) => (
                            <mark
                              key={word}
                              className="rounded bg-[#EED6DF] px-2 py-0.5 text-xs font-medium text-[#4E0D25]"
                            >
                              “{word}”
                            </mark>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="mt-3 text-xs text-[#665860]">
                      {typeof tech.confidence === "number"
                        ? `${t("psychology.confidenceLabel")}: ${Math.round(tech.confidence * 100)}%`
                        : t("psychology.noConfidence")}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Link
          to="/app/emotional-appeal"
          className={buttonVariants({ variant: "primary", size: "sm" })}
        >
          {t("investigation.results.openEmotional")}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          to="/app/evidence"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          {t("investigation.results.openEvidence")}
        </Link>
      </div>
    </div>
  );
}

export default PsychologyPage;
