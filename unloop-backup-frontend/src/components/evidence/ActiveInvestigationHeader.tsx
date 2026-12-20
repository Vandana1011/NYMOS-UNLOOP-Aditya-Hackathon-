import {useLanguage} from '@/src/context/LanguageContext';
import type {ActiveInvestigationMeta} from '@/src/types/evidence';

interface ActiveInvestigationHeaderProps {
  meta: ActiveInvestigationMeta;
  isSample?: boolean;
}

/**
 * Editorial page header for Evidence Lookup displaying active investigation
 * metadata (product name, category, source type, ID) wherever supplied.
 */
export function ActiveInvestigationHeader({
  meta,
  isSample = false,
}: ActiveInvestigationHeaderProps) {
  const {t} = useLanguage();

  const metaItems = [
    meta.productName ? {label: 'Product', value: meta.productName} : null,
    meta.category ? {label: 'Category', value: meta.category} : null,
    meta.sourceType ? {label: 'Source', value: meta.sourceType} : null,
    meta.investigationId !== null
      ? {label: t.investigation.notices.recordIdLabel, value: `#${meta.investigationId}`}
      : null,
  ].filter((item): item is {label: string; value: string} => item !== null);

  return (
    <header className="space-y-4">
      {isSample && (
        <div
          role="note"
          className="rounded-lg border border-[#B85C7C]/50 bg-[#EED6DF]/40 px-4 py-3 font-body text-[13px] text-[#4E0E26]"
        >
          <strong className="font-semibold">Fictional Sample Evidence — Preview Only.</strong>{' '}
          Placeholder examples shown for layout inspection only; never stored in shared state or
          submitted to the backend.
        </div>
      )}

      <div>
        <h1 className="font-editorial text-[2rem] sm:text-[2.5rem] font-medium leading-[1.15] tracking-[-0.015em] text-[#251C21]">
          {t.evidenceLookup.heading}
        </h1>
        <p className="mt-2 font-body text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#78656E]">
          {t.evidenceLookup.subtitle}
        </p>
      </div>

      {metaItems.length > 0 && (
        <dl className="flex flex-wrap gap-x-6 gap-y-2 border-t border-b border-[#E5D5DA] py-3 font-body text-[13px]">
          {metaItems.map((item) => (
            <div key={item.label} className="flex items-baseline gap-1.5 min-w-0">
              <dt className="text-[#78656E]">{item.label}:</dt>
              <dd className="font-medium text-[#251C21] tabular-nums break-words">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}
