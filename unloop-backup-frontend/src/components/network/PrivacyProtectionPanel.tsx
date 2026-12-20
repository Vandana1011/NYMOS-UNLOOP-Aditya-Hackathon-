import {ArrowRight, ShieldCheck} from 'lucide-react';
import {useLanguage} from '@/src/context/LanguageContext';
import type {
  ExcludedRecordSummary,
  SensitiveInfoCategory,
} from '@/src/types/influenceNetwork';
import {SENSITIVE_CATEGORY_LABELS} from '@/src/utils/influenceNetworkViewModel';

interface PrivacyProtectionPanelProps {
  recordsExcluded: number | null;
  excludedRecords: readonly ExcludedRecordSummary[];
  excludedCategoryCounts: Record<SensitiveInfoCategory, number>;
}

const WORKFLOW_STEPS = [
  'Claim normalization',
  'Sensitive information screening',
  'HMAC-SHA256 signature',
  'Regulatory grouping',
  'Distinct advertisement counting',
] as const;

const SCREENED_CATEGORIES: readonly SensitiveInfoCategory[] = [
  'email',
  'phone',
  'aadhaar_like',
  'url',
  'social_handle',
] as const;

/**
 * Documents the actual Python Claim Herd Engine privacy workflow and displays
 * strictly sanitized excluded record counts and detected pattern categories.
 * Never renders restricted personal information or performs browser-side HMAC.
 */
export function PrivacyProtectionPanel({
  recordsExcluded,
  excludedRecords,
  excludedCategoryCounts,
}: PrivacyProtectionPanelProps) {
  const {t} = useLanguage();
  const hasDetectedExclusions = (recordsExcluded ?? excludedRecords.length) > 0;

  return (
    <section
      aria-labelledby="privacy-protection-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7 space-y-6"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EED6DF]/45 text-[#681332]">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2
            id="privacy-protection-heading"
            className="font-editorial text-[1.45rem] font-medium text-[#251C21]"
          >
            {t.influenceNetwork.privacy.heading}
          </h2>
          <p className="mt-1 font-body text-[13.5px] leading-relaxed text-[#78656E]">
            {t.influenceNetwork.privacy.noSecretNote}
          </p>
        </div>
      </div>

      {/* Actual Engine Workflow */}
      <div className="space-y-2.5 border-t border-[#E5D5DA] pt-5">
        <h3 className="font-body text-[13px] font-semibold text-[#251C21]">
          {t.influenceNetwork.privacy.workflowHeading}
        </h3>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-2 font-body text-[13px] text-[#5C4A52]">
          {WORKFLOW_STEPS.map((step, index) => (
            <li key={step} className="inline-flex items-center gap-2">
              <span className="font-medium text-[#251C21]">{step}</span>
              {index < WORKFLOW_STEPS.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 text-[#B85C7C] shrink-0" aria-hidden="true" />
              )}
            </li>
          ))}
        </ol>
      </div>

      {/* Screened Patterns & Excluded Counts */}
      <div className="grid grid-cols-1 gap-6 border-t border-[#E5D5DA] pt-5 md:grid-cols-2">
        <div className="space-y-2.5">
          <h3 className="font-body text-[13px] font-semibold text-[#251C21]">
            {t.influenceNetwork.privacy.categoriesHeading}
          </h3>
          <ul className="divide-y divide-[#E5D5DA]/75 font-body text-[13.5px]">
            {SCREENED_CATEGORIES.map((category) => (
              <li key={category} className="flex items-center justify-between gap-4 py-2">
                <span className="text-[#5C4A52]">{SENSITIVE_CATEGORY_LABELS[category]}</span>
                <span className="font-mono text-[12.5px] font-medium text-[#251C21] tabular-nums">
                  {excludedCategoryCounts[category] > 0
                    ? `${excludedCategoryCounts[category]} flagged`
                    : 'Screened'}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-body text-[13px] font-semibold text-[#251C21]">
              {t.influenceNetwork.privacy.excludedHeading}
            </h3>
            <span className="font-mono text-[12.5px] font-semibold text-[#681332] tabular-nums">
              {recordsExcluded !== null ? `${recordsExcluded} excluded` : 'Unavailable'}
            </span>
          </div>

          {!hasDetectedExclusions ? (
            <p className="font-body text-[13px] leading-relaxed text-[#78656E] italic">
              No records have been excluded in the active batch. Restricted personal content from
              excluded records is never displayed.
            </p>
          ) : excludedRecords.length > 0 ? (
            <ul className="divide-y divide-[#E5D5DA]/75 font-body text-[13px]">
              {excludedRecords.map((record, index) => (
                <li key={record.id} className="py-2 text-[#5C4A52]">
                  <span className="font-medium text-[#251C21] tabular-nums">
                    Excluded entry {index + 1}:
                  </span>{' '}
                  {record.reasonLabel}
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-body text-[13px] leading-relaxed text-[#5C4A52]">
              The backend excluded {recordsExcluded} record(s) during sensitive information
              screening. Detected category labels were not returned; restricted text is withheld.
            </p>
          )}
        </div>
      </div>

      <p className="border-t border-[#E5D5DA]/80 pt-4 font-body text-[12.5px] leading-relaxed text-[#5C4A52]">
        {t.influenceNetwork.privacy.patternDisclaimer}
      </p>
    </section>
  );
}
