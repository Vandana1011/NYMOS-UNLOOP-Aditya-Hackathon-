import {useState} from 'react';
import {ClaimHerdSection} from '@/src/components/investigation/report/ClaimHerdSection';
import {ClaimInvestigationSection} from '@/src/components/investigation/report/ClaimInvestigationSection';
import {EvidenceSummarySection} from '@/src/components/investigation/report/EvidenceSummarySection';
import {InfluenceScoreGauge} from '@/src/components/investigation/report/InfluenceScoreGauge';
import {NextActionsSection} from '@/src/components/investigation/report/NextActionsSection';
import {PauseAndReflectModal} from '@/src/components/investigation/report/PauseAndReflectModal';
import {PersuasionAnalysisSection} from '@/src/components/investigation/report/PersuasionAnalysisSection';
import {PricePromotionSection} from '@/src/components/investigation/report/PricePromotionSection';
import {ProductIntelligenceSection} from '@/src/components/investigation/report/ProductIntelligenceSection';
import {ReportActionsBar} from '@/src/components/investigation/report/ReportActionsBar';
import type {UnifiedInvestigationReportModel} from '@/src/types/investigation';

interface InvestigationReportProps {
  report: UnifiedInvestigationReportModel;
  onStartNew: () => void;
}

/**
 * Complete unified 8-section UNLOOP Investigation Report.
 * Displays actual backend responses (or explicit unavailable/empty states),
 * prominently labelling fictional sample reports when inspected in dev preview.
 */
export function InvestigationReport({report, onStartNew}: InvestigationReportProps) {
  const [isDiaryOpen, setIsDiaryOpen] = useState(report.interventionRequired && !report.isSample);

  const handleExport = () => {
    window.print();
  };

  return (
    <div className="mx-auto w-full max-w-[920px] space-y-6">
      {report.isSample && (
        <div
          role="note"
          className="rounded-lg border border-[#B85C7C]/50 bg-[#EED6DF]/40 px-5 py-3.5 font-body text-[13.5px] text-[#4E0E26]"
        >
          <strong className="font-semibold">Fictional Sample Report — Preview Only.</strong> This
          layout uses clearly fictional placeholder data for visual inspection and is never saved as
          a real investigation.
        </div>
      )}

      <header className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="font-body text-[12.5px] font-medium text-[#B85C7C]">
            UNLOOP Investigation Report
            <span className="mx-2 text-[#E5D5DA]" aria-hidden="true">
              ·
            </span>
            <span className="uppercase">{report.sourceType}</span>
          </p>
          <p className="font-body text-[12.5px] text-[#78656E] tabular-nums">
            {report.investigationId !== null
              ? `Investigation #${report.investigationId}`
              : 'No backend ID'}
            {report.createdAt && (
              <>
                <span className="mx-1.5 text-[#E5D5DA]" aria-hidden="true">
                  ·
                </span>
                {new Date(report.createdAt).toLocaleDateString()}
              </>
            )}
          </p>
        </div>

        <h1 className="mt-3 font-editorial text-[2rem] sm:text-[2.35rem] font-medium leading-tight text-[#251C21]">
          {report.extracted.productName.value.trim() || 'Investigation Findings'}
        </h1>

        {report.interventionRequired && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#681332]/25 bg-[#F8F4EE] px-4 py-3 print:hidden">
            <p className="font-body text-[13.5px] text-[#251C21]">
              The backend flagged this advertisement for a Pause &amp; Reflect moment before
              purchasing.
            </p>
            <button
              type="button"
              onClick={() => setIsDiaryOpen(true)}
              className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center rounded-md bg-[#681332] px-3.5 font-body text-[12.5px] font-medium text-[#F8F4EE] hover:bg-[#4E0E26]"
            >
              Pause and Reflect
            </button>
          </div>
        )}

        <div className="mt-6">
          <ReportActionsBar
            onStartNew={onStartNew}
            onOpenDiary={() => setIsDiaryOpen(true)}
            onExportReport={handleExport}
          />
        </div>
      </header>

      <ProductIntelligenceSection
        extracted={report.extracted}
        identityComparison={report.identityComparison}
      />

      <InfluenceScoreGauge
        score={report.influenceScore}
        level={report.influenceLevel}
        interventionRequired={report.interventionRequired}
      />

      <PersuasionAnalysisSection
        claimText={report.extracted.claimText.value}
        techniques={report.persuasionTechniques}
      />

      <ClaimInvestigationSection claims={report.claims} />

      <EvidenceSummarySection state={report.evidenceState} items={report.evidenceItems} />

      <PricePromotionSection
        extracted={report.extracted}
        historicalPriceStatus={report.historicalPriceStatus}
        historicalPriceSummary={report.historicalPriceSummary}
        countdownStatus={report.countdownStatus}
        visualAnchorStatus={report.visualAnchorStatus}
      />

      <ClaimHerdSection claimHerd={report.claimHerd} />

      <NextActionsSection />

      {/* Printable disclaimer ensuring exported PDFs always include uncertainty guidance */}
      <footer className="rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] p-5 font-body text-[12.5px] leading-relaxed text-[#5C4A52]">
        UNLOOP is an educational and evidence-assisted investigation platform. Results reflect
        detected persuasion signals and available backend records only. Missing or unavailable
        evidence does not prove or disprove a product claim, and identity comparison is not
        authenticity verification.
      </footer>

      <PauseAndReflectModal
        isOpen={isDiaryOpen}
        onClose={() => setIsDiaryOpen(false)}
        voiceMessage={report.voiceMessage}
        defaultDescription={report.extracted.claimText.value}
        defaultSourceUrl={report.extracted.sourceUrl.value}
      />
    </div>
  );
}
