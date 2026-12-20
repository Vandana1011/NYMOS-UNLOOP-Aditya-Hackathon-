import {ArrowRight, Scale} from 'lucide-react';
import {Link} from 'react-router-dom';
import {usePreviewMode} from '@/src/context/PreviewModeContext';

interface DecisionEmptyStateProps {
  title: string;
  description: string;
  ctaLabel: string;
}

/**
 * Calm editorial empty state rendered when no active investigation exists.
 */
export function DecisionEmptyState({title, description, ctaLabel}: DecisionEmptyStateProps) {
  const {isPreviewMode} = usePreviewMode();
  const investigationHref = isPreviewMode ? '/preview/investigation' : '/app/investigation';

  return (
    <section className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] px-6 py-12 text-center sm:px-10 sm:py-16">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E5D5DA] bg-[#F8F4EE] text-[#681332]">
        <Scale className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="mt-5 font-editorial text-[1.75rem] font-medium leading-tight text-[#251C21]">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-xl font-body text-[14.5px] leading-relaxed text-[#5C4A52]">
        {description}
      </p>
      <div className="mt-7 flex justify-center">
        <Link
          to={investigationHref}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#681332] px-6 font-body text-[14px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26]"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
