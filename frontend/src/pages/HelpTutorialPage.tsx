import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  FileText,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const STEPS = [
  { key: "submit", icon: Upload },
  { key: "claims", icon: Sparkles },
  { key: "cues", icon: Brain },
  { key: "verify", icon: ShieldCheck },
  { key: "report", icon: FileText },
] as const;

/**
 * Replayable 5-step onboarding tutorial (Section 16).
 */
export function HelpTutorialPage() {
  const { t } = useTranslation();
  const [stepIndex, setStepIndex] = useState(0);
  const current = STEPS[stepIndex];
  const Icon = current.icon;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
          {t("help.title")}
        </h2>
        <p className="mt-1 text-sm text-[#665860]">{t("help.subtitle")}</p>
      </div>

      {/* Visual step dots */}
      <div className="flex items-center gap-2" role="tablist" aria-label={t("help.title")}>
        {STEPS.map((step, index) => (
          <button
            key={step.key}
            role="tab"
            type="button"
            aria-selected={index === stepIndex}
            aria-label={t(`help.steps.${step.key}.title`)}
            onClick={() => setStepIndex(index)}
            className={cn(
              "h-2.5 flex-1 rounded-full transition-colors",
              index === stepIndex
                ? "bg-[#681332]"
                : index < stepIndex
                ? "bg-[#B85C7C]"
                : "bg-[#E5D9DD]"
            )}
          />
        ))}
      </div>

      <Card className="p-7 text-center sm:p-10">
        <div className="mx-auto mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EED6DF]/80 text-[#681332]">
          <Icon className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="tabular-nums text-xs font-bold uppercase tracking-wider text-[#B85C7C]">
          {t("help.stepCounter", { current: stepIndex + 1, total: STEPS.length })}
        </p>
        <h3 className="mt-2 font-display text-xl font-extrabold text-[#251C21]">
          {t(`help.steps.${current.key}.title`)}
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#3B3036]">
          {t(`help.steps.${current.key}.description`)}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t("help.prev")}
          </Button>
          {stepIndex < STEPS.length - 1 ? (
            <Button
              size="sm"
              onClick={() => setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))}
            >
              {t("help.next")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button size="sm" onClick={() => setStepIndex(0)}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t("help.replay")}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

export default HelpTutorialPage;
