import {RotateCcw, Search} from 'lucide-react';
import {useLanguage} from '@/src/context/LanguageContext';
import type {ClaimVerificationBucket, EvidenceFilterState} from '@/src/types/evidence';

interface EvidenceFiltersProps {
  filters: EvidenceFilterState;
  authorities: string[];
  categories: string[];
  onChange: (next: EvidenceFilterState) => void;
  onReset: () => void;
}

/**
 * Local search and filtering controls operating STRICTLY across evidence
 * already retrieved for the active investigation. Never implies live search
 * across the full Oracle knowledge base.
 */
export function EvidenceFilters({
  filters,
  authorities,
  categories,
  onChange,
  onReset,
}: EvidenceFiltersProps) {
  const {t} = useLanguage();

  const isFiltered =
    filters.searchQuery.trim().length > 0 ||
    filters.claimStatus !== 'all' ||
    filters.authority !== 'all' ||
    filters.category !== 'all' ||
    filters.availability !== 'all';

  return (
    <section
      aria-labelledby="evidence-filters-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="evidence-filters-heading"
          className="font-body text-[14px] font-semibold text-[#251C21]"
        >
          {t.evidenceLookup.sections.filtersHeading}
        </h2>

        {isFiltered && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 font-body text-[12.5px] font-medium text-[#681332] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.evidenceLookup.filters.resetFilters}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-4">
          <label htmlFor="evidence-local-search" className="sr-only">
            {t.evidenceLookup.filters.searchPlaceholder}
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78656E]"
              aria-hidden="true"
            />
            <input
              id="evidence-local-search"
              type="search"
              value={filters.searchQuery}
              placeholder={t.evidenceLookup.filters.searchPlaceholder}
              onChange={(event) => onChange({...filters, searchQuery: event.target.value})}
              className="h-10 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] pl-9 pr-3.5 font-body text-[13.5px] text-[#251C21] placeholder:text-[#78656E]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="filter-claim-status"
            className="block font-body text-[12px] font-medium text-[#78656E]"
          >
            {t.evidenceLookup.filters.claimStatusLabel}
          </label>
          <select
            id="filter-claim-status"
            value={filters.claimStatus}
            onChange={(event) =>
              onChange({
                ...filters,
                claimStatus: event.target.value as 'all' | ClaimVerificationBucket,
              })
            }
            className="mt-1 h-9 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-2.5 font-body text-[13px] text-[#251C21] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
          >
            <option value="all">{t.evidenceLookup.filters.all}</option>
            <option value="supported">{t.evidenceLookup.summary.supported}</option>
            <option value="needs_verification">{t.evidenceLookup.summary.needsVerification}</option>
            <option value="likely_misleading">{t.evidenceLookup.summary.likelyMisleading}</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-authority"
            className="block font-body text-[12px] font-medium text-[#78656E]"
          >
            {t.evidenceLookup.filters.authorityLabel}
          </label>
          <select
            id="filter-authority"
            value={filters.authority}
            onChange={(event) => onChange({...filters, authority: event.target.value})}
            className="mt-1 h-9 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-2.5 font-body text-[13px] text-[#251C21] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
          >
            <option value="all">{t.evidenceLookup.filters.all}</option>
            {authorities.map((auth) => (
              <option key={auth} value={auth}>
                {auth}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="block font-body text-[12px] font-medium text-[#78656E]"
          >
            {t.evidenceLookup.filters.categoryLabel}
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(event) => onChange({...filters, category: event.target.value})}
            className="mt-1 h-9 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-2.5 font-body text-[13px] text-[#251C21] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
          >
            <option value="all">{t.evidenceLookup.filters.all}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-availability"
            className="block font-body text-[12px] font-medium text-[#78656E]"
          >
            {t.evidenceLookup.filters.availabilityLabel}
          </label>
          <select
            id="filter-availability"
            value={filters.availability}
            onChange={(event) =>
              onChange({
                ...filters,
                availability: event.target.value as EvidenceFilterState['availability'],
              })
            }
            className="mt-1 h-9 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-2.5 font-body text-[13px] text-[#251C21] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
          >
            <option value="all">{t.evidenceLookup.filters.all}</option>
            <option value="full_metadata">{t.evidenceLookup.filters.fullMetadata}</option>
            <option value="ids_only">{t.evidenceLookup.filters.idsOnly}</option>
            <option value="missing_source">{t.evidenceLookup.filters.missingSource}</option>
          </select>
        </div>
      </div>

      <p className="font-body text-[12px] leading-relaxed text-[#78656E]">
        {t.evidenceLookup.localFilterNote}
      </p>
    </section>
  );
}
