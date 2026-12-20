import {ArrowRight, Eye, FileSearch} from 'lucide-react';
import {Link} from 'react-router-dom';
import {APP_ROUTES} from '@/src/config/navigation';
import {useLanguage} from '@/src/context/LanguageContext';
import {usePreviewMode} from '@/src/context/PreviewModeContext';

interface EvidenceEmptyStateProps {
  onLoadSample?: () => void;
}

/**
 * Calm editorial empty state shown when no active investigation exists in
 * InvestigationContext. Provides a direct Start Investigation action and,
 * strictly inside dev-only preview mode, an explicit fictional layout preview.
 */
export function EvidenceEmptyState({onLoadSample}: EvidenceEmptyStateProps) {
  const {t} = useLanguage();
  const {isPreviewMode} = usePreviewMode();
  const investigationHref = isPreviewMode ? '/preview/investigation' : APP_ROUTES.investigation;

  return (
    <div className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] px-6 py-12 sm:px-10 sm:py-16 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EED6DF]/45 text-[#681332]">
        <FileSearch className="h-6 w-6" aria-hidden="true" />
      </div>

      <h2 className="mt-5 font-editorial text-[1.75rem] font-medium text-[#251C21]">
        {t.evidenceLookup.emptyStateTitle}
      </h2>
      <p className="mx-auto mt-2.5 max-w-[520px] font-body text-[14.5px] leading-relaxed text-[#78656E]">
        {t.evidenceLookup.emptyStateDescription}
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          to={investigationHref}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#681332] px-5 py-2.5 font-body text-[14px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
        >
          <span>{t.evidenceLookup.startInvestigationCta}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        {import.meta.env.DEV && isPreviewMode && onLoadSample && (
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#B85C7C]/45 bg-[#EED6DF]/30 px-4 py-2.5 font-body text-[13.5px] font-medium text-[#4E0E26] transition-colors hover:border-[#681332]"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Preview Fictional Evidence Sample</span>
          </button>
        )}
      </div>
    </div>
  );
}
