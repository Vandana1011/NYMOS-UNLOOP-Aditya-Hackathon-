import {PlusCircle} from 'lucide-react';
import {Link} from 'react-router-dom';
import {APP_ROUTES} from '@/src/config/navigation';
import {useLanguage} from '@/src/context/LanguageContext';
import {usePreviewMode} from '@/src/context/PreviewModeContext';

interface MissingEvidencePanelProps {
  missingItems: string[];
}

/**
 * Guides the user back to the existing Investigation workflow to supply
 * front/back packaging photos or corrected manual details when information
 * is missing. Never invents OCR or screenshot upload endpoints.
 */
export function MissingEvidencePanel({missingItems}: MissingEvidencePanelProps) {
  const {t} = useLanguage();
  const {isPreviewMode} = usePreviewMode();
  const targetPath = isPreviewMode ? '/preview/investigation' : APP_ROUTES.investigation;

  return (
    <section
      aria-labelledby="missing-evidence-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#F8F4EE]/75 p-5 sm:p-6"
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-1.5">
          <h2
            id="missing-evidence-heading"
            className="font-editorial text-[1.35rem] font-medium text-[#251C21]"
          >
            {t.evidenceLookup.sections.missingHeading}
          </h2>
          <p className="font-body text-[13.5px] leading-relaxed text-[#5C4A52]">
            Return to the Investigation workflow to upload front or back packaging images, correct
            product details, or enter additional claim information manually. Automated OCR and
            packaging upload remain modular until Anjana’s adapter is connected.
          </p>

          {missingItems.length > 0 && (
            <ul className="mt-2 list-disc space-y-0.5 pl-4 font-body text-[12.5px] text-[#78656E]">
              {missingItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>

        <Link
          to={targetPath}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#681332] px-4 py-2 font-body text-[13.5px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
        >
          <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.evidenceLookup.addAdditionalEvidence}</span>
        </Link>
      </div>
    </section>
  );
}
