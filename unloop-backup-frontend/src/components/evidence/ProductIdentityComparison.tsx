import {AlertTriangle, Check, Minus} from 'lucide-react';
import {RegulatoryEvidenceCard} from '@/src/components/evidence/RegulatoryEvidenceCard';
import {useLanguage} from '@/src/context/LanguageContext';
import type {IdentityComparisonRow, ProductIdentityViewModel} from '@/src/types/evidence';

interface ProductIdentityComparisonProps {
  identity: ProductIdentityViewModel;
}

function StatusCell({status}: {status: IdentityComparisonRow['status']}) {
  const {t} = useLanguage();
  if (status === 'match') {
    return (
      <span className="inline-flex items-center gap-1 font-medium text-[#681332]">
        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{t.evidenceLookup.identityNotes.match}</span>
      </span>
    );
  }
  if (status === 'discrepancy') {
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-[#8C1D40]">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{t.evidenceLookup.identityNotes.discrepancy}</span>
      </span>
    );
  }
  if (status === 'missing') {
    return (
      <span className="inline-flex items-center gap-1 text-[#78656E] italic">
        <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{t.evidenceLookup.identityNotes.missing}</span>
      </span>
    );
  }
  return <span className="text-[#78656E]">{t.evidenceLookup.identityNotes.unknown}</span>;
}

/**
 * Side-by-side Product Identity comparison table driven strictly by
 * `product_identity_analysis` from POST /intelligence/analyze.
 * Never labels a product counterfeit solely due to a field discrepancy.
 */
export function ProductIdentityComparison({identity}: ProductIdentityComparisonProps) {
  const {t} = useLanguage();

  return (
    <section
      aria-labelledby="identity-investigation-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="identity-investigation-heading"
          className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
        >
          {t.evidenceLookup.sections.identityHeading}
        </h2>
        {identity.status && (
          <span className="font-body text-[12.5px] font-medium text-[#B85C7C]">
            {identity.status}
          </span>
        )}
      </div>

      {!identity.available ? (
        <p className="font-body text-[14px] text-[#78656E] italic">
          No product identity comparison has been returned by the backend for this investigation
          yet.
        </p>
      ) : (
        <div className="space-y-5">
          {identity.summaryNote && (
            <p className="font-body text-[14px] leading-relaxed text-[#5C4A52]">
              {identity.summaryNote}
            </p>
          )}

          {/* Side-by-side comparison table */}
          {identity.comparisonRows.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-[#E5D5DA]">
              <table className="w-full min-w-[520px] border-collapse text-left font-body text-[13px]">
                <thead className="bg-[#F8F4EE] text-[#5C4A52]">
                  <tr>
                    <th className="border-b border-[#E5D5DA] px-4 py-2.5 font-semibold">
                      {t.evidenceLookup.identityNotes.fieldColumn}
                    </th>
                    <th className="border-b border-[#E5D5DA] px-4 py-2.5 font-semibold">
                      {t.evidenceLookup.identityNotes.submittedColumn}
                    </th>
                    <th className="border-b border-[#E5D5DA] px-4 py-2.5 font-semibold">
                      {t.evidenceLookup.identityNotes.referenceColumn}
                    </th>
                    <th className="border-b border-[#E5D5DA] px-4 py-2.5 font-semibold">
                      {t.evidenceLookup.identityNotes.statusColumn}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5D5DA]/70">
                  {identity.comparisonRows.map((row) => (
                    <tr
                      key={row.field}
                      className={row.status === 'discrepancy' ? 'bg-[#EED6DF]/20' : ''}
                    >
                      <td className="px-4 py-3 font-medium text-[#251C21]">{row.field}</td>
                      <td className="px-4 py-3 text-[#251C21] break-words">
                        {row.submittedValue ?? (
                          <span className="text-[#78656E] italic">Unavailable</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#5C4A52] break-words">
                        {row.referenceValue ?? (
                          <span className="text-[#78656E] italic">Unavailable</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusCell status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Barcode & FSSAI availability */}
          <dl className="grid grid-cols-1 gap-4 border-t border-[#E5D5DA]/80 pt-4 sm:grid-cols-2 font-body text-[13px]">
            <div>
              <dt className="font-medium text-[#251C21]">Barcode availability</dt>
              <dd className="mt-0.5 text-[#5C4A52]">
                {identity.barcodeStatus ?? 'Unavailable'}
              </dd>
              <p className="mt-1 text-[12px] text-[#78656E]">
                {t.evidenceLookup.identityNotes.barcodeFormatNote}
              </p>
            </div>

            <div>
              <dt className="font-medium text-[#251C21]">
                {identity.fssaiApplicable
                  ? 'FSSAI licence availability'
                  : 'FSSAI licence (food products only)'}
              </dt>
              <dd className="mt-0.5 text-[#5C4A52]">
                {identity.fssaiApplicable
                  ? (identity.fssaiStatus ?? 'Unavailable')
                  : 'Not applicable unless this item falls under food regulations.'}
              </dd>
              {identity.fssaiApplicable && (
                <p className="mt-1 text-[12px] text-[#78656E]">
                  {t.evidenceLookup.identityNotes.fssaiPrintedNote}
                </p>
              )}
            </div>
          </dl>

          {/* Matching / Discrepancy / Missing / Fallback lists */}
          <div className="grid grid-cols-1 gap-4 border-t border-[#E5D5DA]/80 pt-4 sm:grid-cols-2">
            {identity.matchingFields.length > 0 && (
              <div>
                <h3 className="font-body text-[12.5px] font-semibold text-[#681332]">
                  Matching fields
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 font-body text-[13px] text-[#5C4A52]">
                  {identity.matchingFields.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {identity.discrepancies.length > 0 && (
              <div>
                <h3 className="font-body text-[12.5px] font-semibold text-[#8C1D40]">
                  Discrepancies
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 font-body text-[13px] text-[#5C4A52]">
                  {identity.discrepancies.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {identity.missingInformation.length > 0 && (
              <div>
                <h3 className="font-body text-[12.5px] font-semibold text-[#251C21]">
                  Missing information
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 font-body text-[13px] text-[#5C4A52]">
                  {identity.missingInformation.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {identity.recommendedFallbackSearches.length > 0 && (
              <div>
                <h3 className="font-body text-[12.5px] font-semibold text-[#251C21]">
                  Recommended fallback searches
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 font-body text-[13px] text-[#5C4A52]">
                  {identity.recommendedFallbackSearches.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {identity.regulatoryEvidence.length > 0 && (
            <div className="space-y-3 border-t border-[#E5D5DA]/80 pt-4">
              <h3 className="font-body text-[13.5px] font-semibold text-[#251C21]">
                Identity regulatory evidence
              </h3>
              <div className="space-y-3">
                {identity.regulatoryEvidence.map((item) => (
                  <RegulatoryEvidenceCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          )}

          <p className="rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-4 py-3 font-body text-[12.5px] leading-relaxed text-[#5C4A52]">
            {t.evidenceLookup.identityNotes.notCounterfeit}
          </p>
        </div>
      )}
    </section>
  );
}
