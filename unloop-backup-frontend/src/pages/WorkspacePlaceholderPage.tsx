import {ArrowLeft} from 'lucide-react';
import {useEffect} from 'react';
import {Link} from 'react-router-dom';
import {APP_ROUTES} from '@/src/config/navigation';
import {useLanguage} from '@/src/context/LanguageContext';
import {resolveWorkspacePath, usePreviewMode} from '@/src/context/PreviewModeContext';
import type {WorkspaceNavKey} from '@/src/types/investigation';

interface WorkspacePlaceholderPageProps {
  navKey: WorkspaceNavKey;
  path: string;
}

/**
 * Clean, honest empty-state placeholder rendered inside AppLayout for workspace
 * sections scheduled in upcoming implementation phases. Never fabricates data or scores.
 */
export function WorkspacePlaceholderPage({navKey, path}: WorkspacePlaceholderPageProps) {
  const {t} = useLanguage();
  const {isPreviewMode} = usePreviewMode();
  const title = t.workspace.nav[navKey];
  const displayPath = resolveWorkspacePath(path, isPreviewMode);

  useEffect(() => {
    document.title = `${title} — UNLOOP`;
  }, [title]);

  return (
    <section
      aria-labelledby="workspace-placeholder-heading"
      className="mx-auto w-full max-w-[720px] rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-8 sm:p-11"
    >
      <p className="font-body text-[12.5px] font-medium text-[#B85C7C]">
        {isPreviewMode ? 'Development Preview — Empty State' : t.workspace.placeholderLabel}
        <span className="mx-2 text-[#E5D5DA]" aria-hidden="true">
          ·
        </span>
        <span className="font-mono text-[12px] text-[#78656E]">{displayPath}</span>
      </p>

      <h1
        id="workspace-placeholder-heading"
        className="mt-3 font-editorial text-[2rem] sm:text-[2.25rem] font-medium leading-tight text-[#251C21]"
      >
        {title}
      </h1>

      <p className="mt-4 max-w-[60ch] font-body text-[15.5px] leading-[1.7] text-[#78656E]">
        {t.workspace.placeholderDescription}
      </p>

      <div className="mt-8 border-t border-[#E5D5DA]/80 pt-6">
        <Link
          to={resolveWorkspacePath(APP_ROUTES.investigation, isPreviewMode)}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#681332] px-5 font-body text-[14px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.workspace.placeholderReturnAction}</span>
        </Link>
      </div>
    </section>
  );
}
