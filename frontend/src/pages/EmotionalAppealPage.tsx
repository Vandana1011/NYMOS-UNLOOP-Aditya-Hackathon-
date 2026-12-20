import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, HeartPulse, Info, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DemoBanner } from "@/components/common/DemoBanner";
import { OpportunityCostCalculator } from "@/components/common/OpportunityCostCalculator";
import { PauseModal } from "@/components/common/PauseModal";
import { StateFeedback } from "@/components/common/StateFeedback";
import { VoiceCompanion } from "@/components/common/VoiceCompanion";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useInvestigation } from "@/context/InvestigationContext";
import { usePreferences } from "@/context/PreferencesContext";
import { useUserData } from "@/context/UserDataContext";
import { resolveVoiceInterrupt, LANGUAGE_TO_LOCALE } from "@/lib/voiceInterrupt";
import { buildDemoInvestigation, type DemoSampleKind } from "@/services/investigationService";

const EmotionalBreakdownChart = lazy(
  () => import("@/components/charts/EmotionalBreakdownChart")
);

const CHECKLIST_KEYS = ["need", "verified", "prices", "withoutOffer"] as const;

export function EmotionalAppealPage() {
  const { t } = useTranslation();
  const { activeResult, setActiveInvestigation } = useInvestigation();
  const { language, setDemoMode } = usePreferences();
  const { logInvestigationToDiary } = useUserData();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [pauseModalOpen, setPauseModalOpen] = useState(false);
  const [pauseReflectionActive, setPauseReflectionActive] = useState(false);
  const [diarySaved, setDiarySaved] = useState(false);
  const handledInterventionIdsRef = useRef<Set<string>>(new Set());

  const voiceInterrupt = useMemo(
    () => resolveVoiceInterrupt(activeResult, language),
    [activeResult, language]
  );
  const interventionRequired = voiceInterrupt.interventionRequired;

  // Automatically display the Vernacular Interrupt Mode modal strictly when backend returns intervention_required: true
  useEffect(() => {
    if (!activeResult) {
      setPauseReflectionActive(false);
      setDiarySaved(false);
      return;
    }
    if (
      interventionRequired &&
      !handledInterventionIdsRef.current.has(activeResult.id)
    ) {
      handledInterventionIdsRef.current.add(activeResult.id);
      setPauseReflectionActive(false);
      setDiarySaved(false);
      setPauseModalOpen(true);
    }
  }, [activeResult, interventionRequired]);

  const chartData = useMemo(() => {
    if (!activeResult) return [];
    const counts = new Map<string, number>();
    for (const cue of activeResult.emotionalCues) {
      const label = t(`emotional.categories.${cue.category}`);
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([category, count]) => ({ category, count }));
  }, [activeResult, t]);

  const handleLoadDemo = (sample: DemoSampleKind) => {
    setDemoMode(true);
    setDiarySaved(false);
    setPauseReflectionActive(false);
    setActiveInvestigation(buildDemoInvestigation(sample));
  };

  if (!activeResult) {
    return (
      <div className="space-y-6">
        <div className="space-y-4">
          <StateFeedback
            kind="empty"
            title={t("emotional.noActiveTitle")}
            message={t("emotional.noActiveBody")}
          />
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link to="/app/investigation" className={buttonVariants({ variant: "primary" })}>
              {t("evidence.goToInvestigation")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Button variant="outline" onClick={() => handleLoadDemo("skincare")}>
              <Sparkles className="h-4 w-4 text-[#681332]" aria-hidden="true" />
              {t("investigation.demoSkincare")}
            </Button>
            <Button variant="outline" onClick={() => handleLoadDemo("buy2get2")}>
              <Sparkles className="h-4 w-4 text-[#681332]" aria-hidden="true" />
              {t("investigation.demoBuy2Get2")}
            </Button>
          </div>
        </div>

        {/* Always show the Voice Companion (audio icon + language switcher + controls) on Emotional Appeal */}
        <VoiceCompanion text="" locale={LANGUAGE_TO_LOCALE[language]} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {activeResult.isDemo && <DemoBanner />}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
            {t("emotional.title")}
          </h2>
          <p className="mt-1 text-sm text-[#665860]">{t("emotional.subtitle")}</p>
        </div>
        <Button variant="soft" size="sm" onClick={() => setPauseModalOpen(true)}>
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          {t("quickCheck.openButton")}
        </Button>
      </div>

      {/* Pause before you buy reminder driven strictly by backend intervention_required */}
      {interventionRequired && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9CFA0] bg-[#FCF4E2] px-4 py-3.5 text-[#915B00]"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-display text-sm font-bold">{t("pause.title")}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#7A4D00]">
                {pauseReflectionActive
                  ? t("pause.pausedBannerBody")
                  : t("pause.neutralLead")}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => setPauseModalOpen(true)}>
            {t("quickCheck.openButton")}
          </Button>
        </div>
      )}

      {/* Prominent Vernacular Interrupt Mode Voice Companion (home of audio feature) */}
      <VoiceCompanion
        text={voiceInterrupt.message}
        locale={voiceInterrupt.messageLocale}
        localizedMessages={voiceInterrupt.localizedMessages}
        audioUrl={voiceInterrupt.audioUrl}
        localizedAudioUrls={voiceInterrupt.localizedAudioUrls}
        isIntervention={interventionRequired}
      />

      {/* Emotional appeal breakdown chart */}
      <Card className="p-5">
        <h3 className="font-display text-base font-bold text-[#251C21]">
          {t("emotional.breakdownTitle")}
        </h3>
        {chartData.length > 0 ? (
          <div className="mt-3">
            <Suspense fallback={<p className="text-xs text-[#665860]">{t("states.loading")}</p>}>
              <EmotionalBreakdownChart data={chartData} />
            </Suspense>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#665860]">{t("emotional.noCues")}</p>
        )}
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-[#F8F4EE] px-3 py-2 text-xs text-[#665860]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#681332]" aria-hidden="true" />
          <span>{t("emotional.disclaimer")}</span>
        </p>
      </Card>

      {/* Emotional cue cards */}
      <div>
        <h3 className="mb-3 font-display text-lg font-bold text-[#251C21]">
          {t("emotional.cuesTitle")}
        </h3>
        {activeResult.emotionalCues.length === 0 ? (
          <Card className="p-5 text-sm text-[#665860]">{t("emotional.noCues")}</Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeResult.emotionalCues.map((cue) => (
              <Card key={cue.id} className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="brand">
                    <HeartPulse className="h-3.5 w-3.5" aria-hidden="true" />
                    {t(`emotional.categories.${cue.category}`)}
                  </Badge>
                </div>
                <p className="mt-3 text-xs font-semibold text-[#665860]">
                  {t("emotional.triggerPhrase")}
                </p>
                <p className="mt-0.5 rounded-lg bg-[#EED6DF]/60 px-2.5 py-1.5 text-sm font-medium text-[#4E0D25]">
                  “{cue.triggerPhrase}”
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-[#3B3036]">{cue.explanation}</p>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Reflection checklist + Opportunity-cost calculator */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-5">
          <h3 className="font-display text-base font-bold text-[#251C21]">
            {t("emotional.checklistTitle")}
          </h3>
          <ul className="mt-3 space-y-2.5">
            {CHECKLIST_KEYS.map((key) => (
              <li key={key}>
                <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[#251C21]">
                  <input
                    type="checkbox"
                    checked={Boolean(checked[key])}
                    onChange={(e) =>
                      setChecked((prev) => ({ ...prev, [key]: e.target.checked }))
                    }
                    className="mt-1 h-4 w-4 shrink-0 rounded accent-[#681332]"
                  />
                  <span>{t(`emotional.checklist.${key}`)}</span>
                </label>
              </li>
            ))}
          </ul>
        </Card>

        <div className="lg:col-span-7">
          <OpportunityCostCalculator defaultPrice={activeResult.advertisedPrice} />
        </div>
      </div>

      <PauseModal
        open={pauseModalOpen}
        onClose={() => setPauseModalOpen(false)}
        defaultPrice={activeResult.advertisedPrice}
        voiceMessage={voiceInterrupt.message}
        voiceLocale={voiceInterrupt.messageLocale}
        localizedVoiceMessages={voiceInterrupt.localizedMessages}
        audioUrl={voiceInterrupt.audioUrl}
        localizedAudioUrls={voiceInterrupt.localizedAudioUrls}
        interventionRequired={interventionRequired}
        onPause={() => {
          setPauseReflectionActive(true);
          setPauseModalOpen(false);
        }}
        onSaveToDiary={() => {
          logInvestigationToDiary(activeResult);
          setDiarySaved(true);
        }}
        diarySaved={diarySaved}
        onContinueAnyway={() => setPauseModalOpen(false)}
      />
    </div>
  );
}

export default EmotionalAppealPage;
