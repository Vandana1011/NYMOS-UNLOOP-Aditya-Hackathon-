import {FileText, Image, Link2} from 'lucide-react';
import type {KeyboardEvent} from 'react';
import {useLanguage} from '@/src/context/LanguageContext';
import type {InvestigationInputMode} from '@/src/types/investigation';

interface InvestigationInputTabsProps {
  activeMode: InvestigationInputMode;
  onChange: (mode: InvestigationInputMode) => void;
  disabled?: boolean;
}

const TAB_ORDER: readonly InvestigationInputMode[] = ['url', 'screenshot', 'text'] as const;

/**
 * Accessible three-mode tab selector (URL / Link, Screenshot, Text)
 * supporting ArrowLeft/ArrowRight/Home/End keyboard navigation.
 */
export function InvestigationInputTabs({
  activeMode,
  onChange,
  disabled = false,
}: InvestigationInputTabsProps) {
  const {t} = useLanguage();

  const tabMeta: Record<
    InvestigationInputMode,
    {label: string; icon: typeof Link2}
  > = {
    url: {label: t.investigation.tabs.url, icon: Link2},
    screenshot: {label: t.investigation.tabs.screenshot, icon: Image},
    text: {label: t.investigation.tabs.text, icon: FileText},
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (disabled) return;
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TAB_ORDER.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = TAB_ORDER.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      const nextMode = TAB_ORDER[nextIndex];
      onChange(nextMode);
      const button = document.getElementById(`investigation-tab-${nextMode}`);
      button?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Investigation input modes"
      className="grid grid-cols-3 gap-1.5 rounded-lg bg-[#F8F4EE] p-1.5 border border-[#E5D5DA]"
    >
      {TAB_ORDER.map((mode, index) => {
        const isActive = activeMode === mode;
        const Icon = tabMeta[mode].icon;

        return (
          <button
            key={mode}
            id={`investigation-tab-${mode}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`investigation-panel-${mode}`}
            tabIndex={isActive ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(mode)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md px-2.5 py-2 font-body text-[13px] sm:text-[14px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:cursor-not-allowed disabled:opacity-60 ${
              isActive
                ? 'bg-[#681332] text-[#F8F4EE]'
                : 'text-[#251C21]/80 hover:bg-[#EED6DF]/45 hover:text-[#681332]'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{tabMeta[mode].label}</span>
          </button>
        );
      })}
    </div>
  );
}
