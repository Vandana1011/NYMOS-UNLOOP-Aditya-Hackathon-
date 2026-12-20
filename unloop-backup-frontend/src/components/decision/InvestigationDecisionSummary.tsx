import {ExternalLink, ImageOff} from 'lucide-react';
import {useState} from 'react';
import type {DecisionSummaryModel} from '@/src/types/decision';

interface InvestigationDecisionSummaryProps {
  summary: DecisionSummaryModel;
}

function formatVerificationLabel(raw: string | null): string {
  if (!raw) return 'Unavailable';
  const normalized = raw.replace(/_/g, ' ').trim();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

/**
 * Displays actual available metadata for the active investigation.
 * Never fabricates missing product names, prices, images, or offer details.
 */
export function InvestigationDecisionSummary({summary}: InvestigationDecisionSummaryProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const showImage = Boolean(summary.productImageUrl && !imageFailed);

  return (
    <section
      aria-labelledby="decision-summary-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5D5DA]/80 pb-4">
        <h2
          id="decision-summary-heading"
          className="font-editorial text-[1.45rem] font-medium leading-tight text-[#251C21]"
        >
          Active Investigation Summary
        </h2>
        <span className="font-body text-[12.5px] font-medium tracking-[0.06em] uppercase text-[#78656E] lining-nums tabular-nums">
          {summary.investigationId !== null
            ? `Investigation #${summary.investigationId}`
            : 'ID unavailable'}
          {summary.isSample ? ' · Fictional Sample' : ''}
        </span>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-[minmax(0,148px)_minmax(0,1fr)] md:items-start">
        <div className="flex aspect-square w-full max-w-[148px] items-center justify-center overflow-hidden rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] text-[#78656E]">
          {showImage ? (
            <img
              src={summary.productImageUrl ?? undefined}
              alt={summary.productName ?? 'Investigated product image'}
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-1.5 px-3 text-center">
              <ImageOff className="h-5 w-5 text-[#78656E]" aria-hidden="true" />
              <span className="font-body text-[11.5px] leading-snug text-[#78656E]">
                No product image available
              </span>
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-4">
          <div>
            <p className="font-body text-[12px] font-medium uppercase tracking-[0.08em] text-[#78656E]">
              Product
            </p>
            <p className="mt-1 font-editorial text-[1.35rem] font-medium leading-snug text-[#251C21]">
              {summary.productName ?? 'Product name unavailable'}
            </p>
            {summary.productUrl && (
              <a
                href={summary.productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex max-w-full items-center gap-1.5 font-body text-[13px] font-medium text-[#681332] hover:text-[#4E0E26] hover:underline"
              >
                <span className="truncate">{summary.productUrl}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 border-t border-[#E5D5DA]/70 pt-4 sm:grid-cols-3">
            <div>
              <dt className="font-body text-[12px] font-medium uppercase tracking-[0.08em] text-[#78656E]">
                Advertised price
              </dt>
              <dd className="mt-1 font-body text-[16px] font-semibold text-[#251C21] lining-nums tabular-nums">
                {summary.advertisedPrice ?? 'Unavailable'}
              </dd>
            </div>
            <div>
              <dt className="font-body text-[12px] font-medium uppercase tracking-[0.08em] text-[#78656E]">
                Original price
              </dt>
              <dd className="mt-1 font-body text-[16px] font-medium text-[#5C4A52] lining-nums tabular-nums">
                {summary.originalPrice ?? 'Unavailable'}
              </dd>
            </div>
            <div>
              <dt className="font-body text-[12px] font-medium uppercase tracking-[0.08em] text-[#78656E]">
                Claim verification status
              </dt>
              <dd className="mt-1 font-body text-[14.5px] font-medium text-[#681332]">
                {formatVerificationLabel(summary.claimVerificationStatus)}
              </dd>
            </div>
          </dl>

          {summary.offerDetails && (
            <div className="border-t border-[#E5D5DA]/70 pt-3">
              <p className="font-body text-[12px] font-medium uppercase tracking-[0.08em] text-[#78656E]">
                Offer details
              </p>
              <p className="mt-1 font-body text-[14px] leading-relaxed text-[#251C21]">
                {summary.offerDetails}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
