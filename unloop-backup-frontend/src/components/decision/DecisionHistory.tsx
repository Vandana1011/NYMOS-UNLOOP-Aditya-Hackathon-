import {RefreshCw} from 'lucide-react';
import type {DecisionOutcome} from '@/src/types/api.types';
import type {DecisionHistoryItem} from '@/src/types/decision';
import {formatDecisionTimestamp} from '@/src/utils/decisionViewModel';

interface DecisionHistoryProps {
  items: DecisionHistoryItem[];
  isLoading: boolean;
  errorMessage: string | null;
  onRefresh?: () => void;
  isPreviewSample?: boolean;
}

const OUTCOME_LABEL: Record<DecisionOutcome, string> = {
  PURCHASED: 'Purchased',
  POSTPONED: 'Decide later',
  NOT_PURCHASED: 'Not purchased',
};

/**
 * Displays authenticated user decision history from GET /decisions/ with
 * product names resolved from actual investigation records only.
 * Never invents product names or presents postponed decisions as money saved.
 */
export function DecisionHistory({
  items,
  isLoading,
  errorMessage,
  onRefresh,
  isPreviewSample = false,
}: DecisionHistoryProps) {
  return (
    <section
      aria-labelledby="decision-history-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5D5DA]/80 pb-4">
        <div>
          <h2
            id="decision-history-heading"
            className="font-editorial text-[1.45rem] font-medium leading-tight text-[#251C21]"
          >
            Decision History
          </h2>
          <p className="mt-1 font-body text-[13px] text-[#5C4A52]">
            {isPreviewSample
              ? 'Fictional sample entries shown for preview only.'
              : 'Recorded choices from your UNLOOP account.'}
          </p>
        </div>

        {onRefresh && !isPreviewSample && (
          <button
            type="button"
            disabled={isLoading}
            onClick={onRefresh}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-3.5 font-body text-[12.5px] font-medium text-[#5C4A52] transition-colors hover:border-[#681332]/40 hover:text-[#681332] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{isLoading ? 'Refreshing…' : 'Refresh'}</span>
          </button>
        )}
      </div>

      {isLoading && items.length === 0 ? (
        <p className="mt-5 font-body text-[14px] text-[#5C4A52]">Loading decision history…</p>
      ) : errorMessage ? (
        <p role="alert" className="mt-5 font-body text-[14px] text-[#8C1D40]">
          {errorMessage}
        </p>
      ) : items.length === 0 ? (
        <p className="mt-5 font-body text-[14px] text-[#5C4A52]">
          No decisions have been recorded yet.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[#E5D5DA]/80">
          {items.map((item) => (
            <li key={item.id} className="space-y-2 py-4 first:pt-1 last:pb-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="font-body text-[15px] font-semibold text-[#251C21]">
                  {item.productName ?? `Investigation #${item.investigationId}`}
                </p>
                <span className="font-body text-[12.5px] font-semibold text-[#681332]">
                  {OUTCOME_LABEL[item.decision]}
                </span>
              </div>
              <p className="font-body text-[12px] text-[#78656E] lining-nums tabular-nums">
                Investigation #{item.investigationId} · {formatDecisionTimestamp(item.timestamp)}
              </p>
              {item.reflection && (
                <p className="font-body text-[13.5px] leading-relaxed text-[#5C4A52]">
                  {item.reflection}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
