import {Check, Copy, ChevronDown, ChevronUp} from 'lucide-react';
import {useState} from 'react';
import {useLanguage} from '@/src/context/LanguageContext';
import type {ClaimGroupViewModel} from '@/src/types/influenceNetwork';

interface ClaimGroupDetailsProps {
  group: ClaimGroupViewModel | null;
}

/**
 * Displays the actual backend fields for the selected claim group.
 * Never reverses HMAC signatures and explicitly labels null regulatory keys as Unmapped.
 */
export function ClaimGroupDetails({group}: ClaimGroupDetailsProps) {
  const {t} = useLanguage();
  const [showFullSignature, setShowFullSignature] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopySignature = async (signature: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(signature);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // Clipboard may be unavailable in restricted contexts; fail quietly.
    }
  };

  return (
    <section
      aria-labelledby="claim-group-details-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="claim-group-details-heading"
          className="font-editorial text-[1.45rem] font-medium text-[#251C21]"
        >
          {t.influenceNetwork.details.heading}
        </h2>
        {group && (
          <p className="font-body text-[12.5px] font-medium text-[#681332]">
            {group.repeatedClaim
              ? t.influenceNetwork.details.repeatedStatus
              : t.influenceNetwork.details.singleStatus}
          </p>
        )}
      </div>

      {!group ? (
        <p className="font-body text-[14px] text-[#78656E] italic">
          {t.influenceNetwork.details.emptySelection}
        </p>
      ) : (
        <div className="space-y-5">
          <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-t border-[#E5D5DA] pt-5 sm:grid-cols-2">
            <div>
              <dt className="font-body text-[12.5px] text-[#78656E]">
                {t.influenceNetwork.details.signatureLabel}
              </dt>
              <dd className="mt-1.5 space-y-2">
                <p className="break-all font-mono text-[13px] font-medium text-[#251C21]">
                  {showFullSignature ? group.claimSignature : group.shortSignature}
                </p>
                <div className="flex flex-wrap items-center gap-3 font-body text-[12px]">
                  {group.claimSignature.length > group.shortSignature.length && (
                    <button
                      type="button"
                      onClick={() => setShowFullSignature((prev) => !prev)}
                      className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#681332] hover:underline"
                    >
                      {showFullSignature ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Show shortened</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Show full digest</span>
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleCopySignature(group.claimSignature)}
                    className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#5C4A52] hover:text-[#681332]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy digest</span>
                      </>
                    )}
                  </button>
                </div>
              </dd>
            </div>

            <div>
              <dt className="font-body text-[12.5px] text-[#78656E]">
                {t.influenceNetwork.details.occurrenceLabel}
              </dt>
              <dd className="mt-1 font-body text-[1.5rem] font-semibold leading-tight text-[#251C21] lining-nums tabular-nums">
                {group.occurrenceCount}
              </dd>
            </div>

            <div>
              <dt className="font-body text-[12.5px] text-[#78656E]">
                {t.influenceNetwork.details.regulatoryKeyLabel}
              </dt>
              <dd className="mt-1 font-body text-[14px] font-medium text-[#251C21] break-words">
                {group.regulatoryKey ?? t.influenceNetwork.details.unmapped}
              </dd>
            </div>

            <div>
              <dt className="font-body text-[12.5px] text-[#78656E]">
                {t.influenceNetwork.details.statusLabel}
              </dt>
              <dd className="mt-1 font-body text-[14px] font-medium text-[#251C21]">
                {group.repeatedClaim
                  ? t.influenceNetwork.details.repeatedStatus
                  : t.influenceNetwork.details.singleStatus}
              </dd>
            </div>

            <div>
              <dt className="font-body text-[12.5px] text-[#78656E]">
                {t.influenceNetwork.details.authorityLabel}
              </dt>
              <dd className="mt-1 font-body text-[14px] text-[#251C21]">
                {group.mappedAuthority ?? t.influenceNetwork.details.unavailable}
              </dd>
            </div>

            <div>
              <dt className="font-body text-[12.5px] text-[#78656E]">
                {t.influenceNetwork.details.topicLabel}
              </dt>
              <dd className="mt-1 font-body text-[14px] text-[#251C21] capitalize">
                {group.mappedTopic ?? t.influenceNetwork.details.unavailable}
              </dd>
            </div>
          </dl>

          <div className="space-y-1.5 border-t border-[#E5D5DA]/80 pt-4 font-body text-[12.5px] leading-relaxed text-[#5C4A52]">
            <p>{t.influenceNetwork.details.hmacNote}</p>
            <p>{t.influenceNetwork.details.regulatoryDisclaimer}</p>
          </div>
        </div>
      )}
    </section>
  );
}
