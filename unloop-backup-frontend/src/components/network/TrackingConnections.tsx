import {Link2} from 'lucide-react';
import {useLanguage} from '@/src/context/LanguageContext';
import type {TrackingEvidenceKind, TrackingEvidenceState} from '@/src/types/influenceNetwork';

interface TrackingConnectionsProps {
  tracking: TrackingEvidenceState;
}

const KIND_LABELS: Record<TrackingEvidenceKind, string> = {
  referral_id: 'Referral identifier',
  utm_campaign: 'UTM campaign parameter',
  promo_code: 'Shared promotional code',
  tracking_id: 'Tracking identifier',
  merchant_url: 'Merchant / destination URL',
};

/**
 * Separate Tracking & Referral Connections section modularized for Anjana's
 * investigation adapter. Draws relationships strictly from extracted evidence;
 * otherwise displays "Tracking evidence unavailable".
 */
export function TrackingConnections({tracking}: TrackingConnectionsProps) {
  const {t} = useLanguage();

  return (
    <section
      aria-labelledby="tracking-connections-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7 space-y-4"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EED6DF]/40 text-[#681332]">
          <Link2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2
            id="tracking-connections-heading"
            className="font-editorial text-[1.45rem] font-medium text-[#251C21]"
          >
            {t.influenceNetwork.tracking.heading}
          </h2>
          <p className="mt-1 font-body text-[13px] text-[#78656E]">
            Modular adapter view for referral IDs, UTM parameters, promotional codes, tracking
            identifiers, and destination URL relationships.
          </p>
        </div>
      </div>

      {tracking.status === 'unavailable' || tracking.nodes.length === 0 ? (
        <div className="rounded-lg border border-[#E5D5DA] bg-[#F8F4EE]/70 px-5 py-6">
          <p className="font-body text-[14px] font-semibold text-[#251C21]">
            {t.influenceNetwork.tracking.unavailableTitle}
          </p>
          <p className="mt-1.5 font-body text-[13px] leading-relaxed text-[#78656E]">
            {t.influenceNetwork.tracking.unavailableDescription}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <ul className="divide-y divide-[#E5D5DA]/80 border-t border-b border-[#E5D5DA]">
            {tracking.nodes.map((node) => (
              <li
                key={node.id}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 font-body text-[13.5px]"
              >
                <div>
                  <span className="font-medium text-[#251C21]">{node.label}</span>
                  <span className="mx-2 text-[#78656E]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[12.5px] text-[#78656E]">{KIND_LABELS[node.kind]}</span>
                </div>
                <span className="font-mono text-[12.5px] text-[#4E0E26] break-all">
                  {node.value}
                </span>
              </li>
            ))}
          </ul>

          {tracking.edges.length > 0 && (
            <ul className="space-y-1.5 font-body text-[13px] text-[#5C4A52]">
              {tracking.edges.map((edge) => (
                <li key={edge.id}>{edge.relationship}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <p className="font-body text-[12.5px] leading-relaxed text-[#5C4A52]">
        {t.influenceNetwork.tracking.disclaimer}
      </p>
    </section>
  );
}
