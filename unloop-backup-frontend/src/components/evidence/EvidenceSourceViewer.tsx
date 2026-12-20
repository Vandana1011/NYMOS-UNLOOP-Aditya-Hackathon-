import {ExternalLink} from 'lucide-react';
import {useLanguage} from '@/src/context/LanguageContext';
import {isValidHttpUrl} from '@/src/services/apiClient';

interface EvidenceSourceViewerProps {
  url: string | null;
  passage: string | null;
  isExpanded: boolean;
}

/**
 * Displays an expandable regulatory passage and safe external source link.
 * Blocks non-HTTP(S) schemes (e.g., javascript:) and opens external sources
 * with rel="noopener noreferrer".
 */
export function EvidenceSourceViewer({url, passage, isExpanded}: EvidenceSourceViewerProps) {
  const {t} = useLanguage();
  const safeUrl = url && isValidHttpUrl(url) ? url : null;

  return (
    <div className="space-y-3">
      {passage && (
        <div
          className={`rounded-lg border border-[#E5D5DA]/80 bg-[#F8F4EE]/75 p-4 font-body text-[13.5px] leading-[1.65] text-[#251C21] ${
            isExpanded ? '' : 'line-clamp-2'
          }`}
        >
          {passage}
        </div>
      )}

      {safeUrl && (
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[36px] items-center gap-1.5 font-body text-[13px] font-medium text-[#681332] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
        >
          <span>{t.evidenceLookup.openOriginalSource}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
