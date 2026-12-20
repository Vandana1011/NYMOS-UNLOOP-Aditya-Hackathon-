import {FileSearch, Network, Scale, ScanSearch} from 'lucide-react';
import type {RoadmapIconName, RoadmapStage} from '@/src/types';

interface RoadmapNodeProps {
  stage: RoadmapStage;
  stageIndex: number;
  isActive: boolean;
  /** Layout presentation mode matching desktop central corridor or mobile left rail. */
  layout: 'desktop' | 'mobile';
}

const ICON_MAP: Record<RoadmapIconName, typeof FileSearch> = {
  'file-search': FileSearch,
  'scan-search': ScanSearch,
  network: Network,
  scale: Scale,
};

/**
 * Renders an individual stage aligned strictly beside its corresponding numbered
 * roadmap node. Uses calm typography without bulky card borders.
 */
export function RoadmapNode({stage, stageIndex, isActive, layout}: RoadmapNodeProps) {
  const Icon = ICON_MAP[stage.icon];
  const isLeftAligned = stage.alignment === 'left';

  if (layout === 'mobile') {
    return (
      <article
        data-roadmap-stage={stageIndex}
        aria-labelledby={`roadmap-mobile-title-${stage.id}`}
        className={`roadmap-stage-copy py-5 flex items-start gap-4 ${
          isActive ? 'opacity-100 translate-y-0' : 'opacity-40 translate-y-2'
        }`}
      >
        <div
          className={`mt-0.5 flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border text-[12px] font-medium tabular-nums transition-colors duration-300 ${
            isActive
              ? 'border-[#681332] bg-[#681332] text-[#F8F4EE]'
              : 'border-[#E5D5DA] bg-[#FFFCF9] text-[#78656E]'
          }`}
        >
          {stage.stepNumber}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Icon className="h-[17px] w-[17px] shrink-0 text-[#681332]" aria-hidden="true" />
            <h3
              id={`roadmap-mobile-title-${stage.id}`}
              className="font-editorial text-[22px] font-medium leading-[1.2] text-[#251C21]"
            >
              {stage.title}
            </h3>
          </div>
          <p className="mt-2 font-body text-[14.5px] leading-[1.68] text-[#78656E]">
            {stage.description}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article
      data-roadmap-stage={stageIndex}
      aria-labelledby={`roadmap-title-${stage.id}`}
      className={`roadmap-stage-copy h-[200px] grid grid-cols-[1fr_140px_1fr] items-center ${
        isActive ? 'opacity-100 translate-y-0' : 'opacity-35 translate-y-3'
      }`}
    >
      {/* Column 1: Left stage description (stages 01 and 03) */}
      <div className="pr-8 lg:pr-12 text-right">
        {isLeftAligned && (
          <div className="inline-block max-w-[380px]">
            <div className="flex items-center justify-end gap-2.5">
              <h3
                id={`roadmap-title-${stage.id}`}
                className="font-editorial text-[28px] lg:text-[30px] font-medium leading-[1.18] text-[#251C21]"
              >
                {stage.title}
              </h3>
              <Icon className="h-[18px] w-[18px] shrink-0 text-[#681332]" aria-hidden="true" />
            </div>
            <p className="mt-2.5 font-body text-[15px] lg:text-[15.5px] leading-[1.68] text-[#78656E]">
              {stage.description}
            </p>
          </div>
        )}
      </div>

      {/* Column 2: Reserved central SVG corridor — numbered node placed accurately on curve */}
      <div className="relative h-full w-[140px] pointer-events-none">
        <div
          className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-[38px] w-[38px] items-center justify-center rounded-full border text-[12.5px] font-medium tabular-nums transition-colors duration-300 ${
            isActive
              ? 'border-[#681332] bg-[#681332] text-[#F8F4EE]'
              : 'border-[#E5D5DA] bg-[#FFFCF9] text-[#78656E]'
          }`}
          style={{
            left: `${stage.desktopPosition.x}px`,
            top: '50%',
          }}
        >
          {stage.stepNumber}
        </div>
      </div>

      {/* Column 3: Right stage description (stages 02 and 04) */}
      <div className="pl-8 lg:pl-12 text-left">
        {!isLeftAligned && (
          <div className="inline-block max-w-[380px]">
            <div className="flex items-center justify-start gap-2.5">
              <Icon className="h-[18px] w-[18px] shrink-0 text-[#681332]" aria-hidden="true" />
              <h3
                id={`roadmap-title-${stage.id}`}
                className="font-editorial text-[28px] lg:text-[30px] font-medium leading-[1.18] text-[#251C21]"
              >
                {stage.title}
              </h3>
            </div>
            <p className="mt-2.5 font-body text-[15px] lg:text-[15.5px] leading-[1.68] text-[#78656E]">
              {stage.description}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
