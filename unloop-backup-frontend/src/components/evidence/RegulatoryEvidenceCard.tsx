import {ChevronDown, ChevronUp} from 'lucide-react';
import {useState} from 'react';
import {EvidenceSourceViewer} from '@/src/components/evidence/EvidenceSourceViewer';
import {useLanguage} from '@/src/context/LanguageContext';
import type {EvidenceReferenceItem} from '@/src/types/evidence';

interface RegulatoryEvidenceCardProps {
  item: EvidenceReferenceItem;
}

/**
 * Expandable Regulatory Evidence Library card displaying only backend-supplied
 * metadata fields (title, authority, passage, URL, page number, evidence ID,
 * retrieval date, verification status).
 */
export function RegulatoryEvidenceCard({item}: RegulatoryEvidenceCardProps) {
  const {t} = useLanguage();
  const [expanded, setExpanded] = useState(false);

  const canExpand = Boolean(item.passage && item.passage.length > 140);

  return (
    <article className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-6 space-y-3.5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-body text-[15px] font-semibold leading-snug text-[#251C21] break-words">
            {item.title ?? (item.evidenceId ? `Evidence reference ${item.evidenceId}` : 'Evidence source')}
          </h3>

          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-body text-[12.5px] text-[#78656E] tabular-nums">
            {item.authority && <span className="font-medium text-[#5C4A52]">{item.authority}</span>}
            {item.pageNumber !== null && <span>Page {item.pageNumber}</span>}
            {item.evidenceId && <span className="font-mono text-[11.5px]">ID: {item.evidenceId}</span>}
            {item.retrievalDate && <span>Retrieved: {item.retrievalDate}</span>}
          </div>
        </div>

        {item.verificationStatus && (
          <span className="font-body text-[12px] font-medium text-[#B85C7C] shrink-0">
            {item.verificationStatus}
          </span>
        )}
      </div>

      {item.isMetadataUnavailable ? (
        <p className="rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-4 py-3 font-body text-[13px] text-[#78656E] italic">
          Full source metadata is unavailable for this reference ID. No separate retrieval endpoint
          is confirmed.
        </p>
      ) : (
        <EvidenceSourceViewer
          url={item.url}
          passage={item.passage}
          isExpanded={expanded || !canExpand}
        />
      )}

      {item.similarityNote && (
        <p className="font-body text-[12px] text-[#78656E]">{item.similarityNote}</p>
      )}

      {canExpand && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 font-body text-[12.5px] font-medium text-[#681332] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
        >
          <span>
            {expanded ? t.evidenceLookup.collapsePassage : t.evidenceLookup.expandPassage}
          </span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      )}
    </article>
  );
}
