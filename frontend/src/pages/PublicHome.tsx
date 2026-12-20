import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  Brain,
  CheckCircle2,
  Eye,
  FileSearch,
  HeartPulse,
  HelpCircle,
  Link2,
  Scale,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
  Volume2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const PILLAR_KEYS = [
  { key: "understand", icon: Eye },
  { key: "investigate", icon: FileSearch },
  { key: "connect", icon: Link2 },
  { key: "decide", icon: Scale },
] as const;

const WORKFLOW_STEPS = [
  { key: "submit", icon: Upload },
  { key: "decode", icon: Sparkles },
  { key: "verify", icon: ShieldCheck },
  { key: "reflect", icon: BookMarked },
] as const;

export function PublicHome() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const getStartedTarget = isAuthenticated ? "/investigate" : "/register";

  return (
    <div className="overflow-x-clip">
      {/* Hero section — asymmetric editorial split featuring original UNLOOP logo */}
      <section className="mx-auto max-w-[1200px] px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8 lg:pt-20 lg:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <h1 className="font-display text-[2.15rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#251C21] sm:text-5xl lg:text-[3.25rem]">
              {t("publicHome.hero.title")}
            </h1>

            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#3B3036] sm:text-[1.0625rem]">
              {t("publicHome.hero.subtitle")}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={getStartedTarget}
                className={cn(
                  buttonVariants({ variant: "primary", size: "lg" }),
                  "w-full sm:w-auto"
                )}
              >
                {t("publicHome.hero.primaryCta")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "w-full sm:w-auto"
                )}
              >
                {t("publicHome.hero.secondaryCta")}
              </a>
            </div>

            <p className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-[#665860] sm:text-sm">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#681332]" aria-hidden="true" />
              <span>{t("publicHome.hero.note")}</span>
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[22px] border border-[#E5D9DD] bg-white p-2.5 shadow-[0_22px_50px_-24px_rgba(104,19,50,0.22)] sm:p-3">
              <div className="relative overflow-hidden rounded-[14px] bg-[#F8F4EE]">
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src="/unloop-home-logo.png"
                    alt={t("publicHome.hero.logoAlt")}
                    className="h-full w-full scale-[1.06] object-cover object-center"
                    width={1280}
                    height={800}
                    loading="eager"
                  />
                </div>
              </div>

              {/* Four analytical lenses strip beneath the logo frame */}
              <div className="mt-2.5 grid grid-cols-2 gap-2 px-1 pb-1 sm:grid-cols-4">
                <div className="rounded-[10px] bg-[#F8F4EE] px-2.5 py-2 text-center">
                  <span className="block text-[11px] font-semibold text-[#681332]">
                    {t("publicHome.hero.lensLabels.claims")}
                  </span>
                </div>
                <div className="rounded-[10px] bg-[#F8F4EE] px-2.5 py-2 text-center">
                  <span className="block text-[11px] font-semibold text-[#681332]">
                    {t("publicHome.hero.lensLabels.psychology")}
                  </span>
                </div>
                <div className="rounded-[10px] bg-[#F8F4EE] px-2.5 py-2 text-center">
                  <span className="block text-[11px] font-semibold text-[#681332]">
                    {t("publicHome.hero.lensLabels.emotions")}
                  </span>
                </div>
                <div className="rounded-[10px] bg-[#F8F4EE] px-2.5 py-2 text-center">
                  <span className="block text-[11px] font-semibold text-[#681332]">
                    {t("publicHome.hero.lensLabels.exposure")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four core pillars — stepped horizontal progression band */}
      <section
        id="about"
        className="scroll-mt-16 border-y border-[#E5D9DD] bg-white"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#251C21] sm:text-3xl">
              {t("publicHome.pillars.title")}
            </h2>
            <p className="mt-3 text-base text-[#665860]">
              {t("publicHome.pillars.subtitle")}
            </p>
          </div>

          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#E5D9DD]">
            {PILLAR_KEYS.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className="flex flex-col border-t border-[#E5D9DD] pt-6 first:border-t-0 first:pt-0 sm:border-t-0 sm:pt-0 lg:px-6 lg:first:pl-0 lg:last:pr-0"
              >
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EED6DF]/75 text-[#681332]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#251C21]">
                  {t(`publicHome.pillars.${key}.title`)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3B3036]">
                  {t(`publicHome.pillars.${key}.description`)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* How UNLOOP works — visual 4-step pipeline + honest illustrative summary */}
      <section
        id="how-it-works"
        className="scroll-mt-16 mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#251C21] sm:text-3xl">
              {t("publicHome.workflow.title")}
            </h2>
            <p className="mt-3 text-base text-[#665860]">
              {t("publicHome.workflow.subtitle")}
            </p>

            {/* Illustrative output structure — explicitly labelled */}
            <div className="mt-8 rounded-2xl border border-[#E5D9DD] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5D9DD] pb-3">
                <span className="font-display text-sm font-bold text-[#251C21]">
                  {t("publicHome.workflow.sample.title")}
                </span>
                <span className="rounded-full bg-[#F5E8ED] px-2.5 py-0.5 text-[11px] font-medium text-[#681332]">
                  {t("publicHome.workflow.previewLabel")}
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-[#EAF5EE] px-3.5 py-2.5 text-sm font-medium text-[#1D6F42]">
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {t("publicHome.workflow.sample.supported")}
                  </span>
                  <span className="h-2 w-12 overflow-hidden rounded-full bg-[#B7DEC6]">
                    <span className="block h-full w-2/3 rounded-full bg-[#1D6F42]" />
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl bg-[#FCF4E2] px-3.5 py-2.5 text-sm font-medium text-[#915B00]">
                  <span className="inline-flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {t("publicHome.workflow.sample.verify")}
                  </span>
                  <span className="h-2 w-12 overflow-hidden rounded-full bg-[#E9CFA0]">
                    <span className="block h-full w-1/2 rounded-full bg-[#915B00]" />
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl bg-[#FCEBEC] px-3.5 py-2.5 text-sm font-medium text-[#A32028]">
                  <span className="inline-flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {t("publicHome.workflow.sample.misleading")}
                  </span>
                  <span className="h-2 w-12 overflow-hidden rounded-full bg-[#E9BCC0]">
                    <span className="block h-full w-1/3 rounded-full bg-[#A32028]" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ol className="relative flex flex-col gap-4">
              {WORKFLOW_STEPS.map(({ key, icon: Icon }, index) => (
                <li
                  key={key}
                  className="flex items-start gap-4 rounded-2xl border border-[#E5D9DD] bg-white p-5 transition-colors hover:border-[#B85C7C]/60"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#681332] text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2.5">
                      <span className="tabular-nums text-xs font-semibold text-[#B85C7C]">
                        {index + 1}
                      </span>
                      <h3 className="font-display text-base font-bold text-[#251C21] sm:text-lg">
                        {t(`publicHome.workflow.steps.${key}.title`)}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#3B3036]">
                      {t(`publicHome.workflow.steps.${key}.description`)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Key features & differentiators — varied asymmetric bento grid */}
      <section
        id="features"
        className="scroll-mt-16 border-t border-[#E5D9DD] bg-[#F3ECE3]/60"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#251C21] sm:text-3xl">
              {t("publicHome.features.title")}
            </h2>
            <p className="mt-3 text-base text-[#665860]">
              {t("publicHome.features.subtitle")}
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-12">
            {/* Evidence-first (wide feature) */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#E5D9DD] bg-white p-6 md:col-span-7">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF5EE] text-[#1D6F42]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#251C21]">
                  {t("publicHome.features.evidence.title")}
                </h3>
                <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[#3B3036]">
                  {t("publicHome.features.evidence.description")}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Badge tone="supported">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  FSSAI
                </Badge>
                <Badge tone="verify">
                  <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  CDSCO
                </Badge>
                <Badge tone="brand">
                  <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                  ASCI
                </Badge>
              </div>
            </article>

            {/* Influence ID */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#E5D9DD] bg-white p-6 md:col-span-5">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5E8ED] text-[#681332]">
                  <Brain className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#251C21]">
                  {t("publicHome.features.influenceId.title")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3B3036]">
                  {t("publicHome.features.influenceId.description")}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {["Urgency", "Scarcity", "FOMO", "Social Proof"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[#F8F4EE] px-2 py-1 text-xs font-medium text-[#681332]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>

            {/* Emotional Appeal Detection */}
            <article className="rounded-2xl border border-[#E5D9DD] bg-white p-6 md:col-span-4">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EED6DF] text-[#681332]">
                <HeartPulse className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#251C21]">
                {t("publicHome.features.emotional.title")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#3B3036]">
                {t("publicHome.features.emotional.description")}
              </p>
            </article>

            {/* Personal Influence Diary */}
            <article className="rounded-2xl border border-[#E5D9DD] bg-white p-6 md:col-span-4">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5E8ED] text-[#681332]">
                <BookMarked className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#251C21]">
                {t("publicHome.features.diary.title")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#3B3036]">
                {t("publicHome.features.diary.description")}
              </p>
            </article>

            {/* Multilingual Voice Companion */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#E5D9DD] bg-white p-6 md:col-span-4">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5E8ED] text-[#681332]">
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#251C21]">
                  {t("publicHome.features.voice.title")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3B3036]">
                  {t("publicHome.features.voice.description")}
                </p>
              </div>
              <p className="mt-4 text-xs font-semibold tracking-wide text-[#B85C7C]">
                {t("publicHome.features.voiceLangs")}
              </p>
            </article>

            {/* Mobile accessibility (full-width calm strip) */}
            <article className="flex flex-col gap-4 rounded-2xl border border-[#E5D9DD] bg-white p-6 sm:flex-row sm:items-center sm:justify-between md:col-span-12">
              <div className="flex items-start gap-4">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EED6DF]/80 text-[#681332]">
                  <Smartphone className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#251C21]">
                    {t("publicHome.features.mobile.title")}
                  </h3>
                  <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-[#3B3036]">
                    {t("publicHome.features.mobile.description")}
                  </p>
                </div>
              </div>
              <Badge tone="brand" className="self-start sm:self-center">
                {t("publicHome.features.mobileTag")}
              </Badge>
            </article>
          </div>
        </div>
      </section>

      {/* Bottom CTA band */}
      <section className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#E3C1CE] bg-[#EED6DF]/45 p-7 sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#251C21] sm:text-3xl">
              {t("publicHome.cta.title")}
            </h2>
            <p className="mt-2 text-base text-[#3B3036]">
              {t("publicHome.cta.subtitle")}
            </p>
          </div>

          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <Link
              to="/register"
              className={cn(
                buttonVariants({ variant: "primary", size: "lg" }),
                "w-full sm:w-auto"
              )}
            >
              {t("publicHome.cta.signUp")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/login"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "w-full sm:w-auto"
              )}
            >
              {t("publicHome.cta.login")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
export default PublicHome;
