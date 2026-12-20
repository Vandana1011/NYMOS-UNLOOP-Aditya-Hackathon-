import {List, Network, RotateCcw, ZoomIn, ZoomOut} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useLanguage} from '@/src/context/LanguageContext';
import type {ClaimGroupViewModel} from '@/src/types/influenceNetwork';
import {
  computeRadarLayout,
  RADAR_VIEWBOX_HEIGHT,
  RADAR_VIEWBOX_WIDTH,
} from '@/src/utils/influenceNetworkViewModel';

interface ClaimHerdRadarProps {
  groups: readonly ClaimGroupViewModel[];
  selectedGroupId: string | null;
  onSelectGroup: (groupId: string) => void;
}

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 1.75;
const ZOOM_STEP = 0.25;

/**
 * Interactive, privacy-preserving SVG Claim Herd Radar.
 *
 * Strictly renders each returned claim group as an isolated central node with
 * anonymous satellite dots representing its aggregate occurrence count.
 * Zero advertiser identities, ad IDs, or cross-group edges are ever drawn.
 */
export function ClaimHerdRadar({
  groups,
  selectedGroupId,
  onSelectGroup,
}: ClaimHerdRadarProps) {
  const {t} = useLanguage();
  const [zoom, setZoom] = useState(1);
  const [viewMode, setViewMode] = useState<'radar' | 'list'>('radar');

  const layout = useMemo(() => computeRadarLayout(groups), [groups]);

  const groupMap = useMemo(() => {
    const map = new Map<string, ClaimGroupViewModel>();
    groups.forEach((group) => map.set(group.id, group));
    return map;
  }, [groups]);

  const handleZoomIn = () => setZoom((z) => Math.min(MAX_ZOOM, Math.round((z + ZOOM_STEP) * 100) / 100));
  const handleZoomOut = () => setZoom((z) => Math.max(MIN_ZOOM, Math.round((z - ZOOM_STEP) * 100) / 100));
  const handleReset = () => setZoom(1);

  return (
    <section
      aria-labelledby="claim-herd-radar-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-[560px]">
          <h2
            id="claim-herd-radar-heading"
            className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
          >
            {t.influenceNetwork.radar.heading}
          </h2>
          <p className="mt-1.5 font-body text-[13.5px] leading-relaxed text-[#78656E]">
            {t.influenceNetwork.radar.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Visualization display mode"
            className="inline-flex items-center rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewMode('radar')}
              aria-pressed={viewMode === 'radar'}
              className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 font-body text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'radar'
                  ? 'bg-[#FFFCF9] text-[#681332] shadow-xs'
                  : 'text-[#78656E] hover:text-[#251C21]'
              }`}
            >
              <Network className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.influenceNetwork.radar.radarView}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 font-body text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'list'
                  ? 'bg-[#FFFCF9] text-[#681332] shadow-xs'
                  : 'text-[#78656E] hover:text-[#251C21]'
              }`}
            >
              <List className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.influenceNetwork.radar.listView}</span>
            </button>
          </div>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-lg border border-[#E5D5DA] bg-[#F8F4EE]/60 px-6 py-10 text-center">
          <p className="font-editorial text-[1.2rem] font-medium text-[#251C21]">
            {t.influenceNetwork.radar.noGroupsTitle}
          </p>
          <p className="mx-auto mt-1.5 max-w-[460px] font-body text-[13.5px] text-[#78656E]">
            {t.influenceNetwork.radar.noGroupsDescription}
          </p>
        </div>
      ) : viewMode === 'radar' ? (
        <div className="space-y-3">
          {/* Toolbar with zoom, reset, and aggregate legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-b border-[#E5D5DA]/80 py-2.5 font-body text-[12.5px] text-[#5C4A52]">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium text-[#251C21]">
                {t.influenceNetwork.radar.aggregateNotice}
              </span>
              <span aria-hidden="true">·</span>
              <span>Larger circle indicates higher occurrence count</span>
              <span aria-hidden="true">·</span>
              <span>No cross-group links</span>
            </p>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= MIN_ZOOM}
                aria-label={t.influenceNetwork.radar.zoomOut}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5D5DA] bg-[#F8F4EE] text-[#251C21] transition-colors hover:border-[#681332]/45 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="min-w-[46px] text-center font-mono text-[12px] text-[#5C4A52] tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= MAX_ZOOM}
                aria-label={t.influenceNetwork.radar.zoomIn}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5D5DA] bg-[#F8F4EE] text-[#251C21] transition-colors hover:border-[#681332]/45 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label={t.influenceNetwork.radar.resetView}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-[#E5D5DA] bg-[#F8F4EE] px-2.5 text-[12px] font-medium text-[#251C21] transition-colors hover:border-[#681332]/45 whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{t.influenceNetwork.radar.resetView}</span>
              </button>
            </div>
          </div>

          {/* Interactive SVG surface */}
          <div className="overflow-auto rounded-lg border border-[#E5D5DA] bg-[#F8F4EE]/75">
            <svg
              role="img"
              aria-label={`Claim Herd Radar showing ${groups.length} aggregate claim groups with anonymous occurrence nodes and no cross-group edges.`}
              data-testid="claim-herd-radar-svg"
              viewBox={`0 0 ${RADAR_VIEWBOX_WIDTH} ${RADAR_VIEWBOX_HEIGHT}`}
              className="mx-auto block h-auto w-full min-w-[300px] select-none"
            >
              <defs>
                <radialGradient id="unloop-radar-bg" cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor="#EED6DF" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#F8F4EE" stopOpacity="0" />
                </radialGradient>
              </defs>

              <g
                transform={`translate(${RADAR_VIEWBOX_WIDTH / 2} ${RADAR_VIEWBOX_HEIGHT / 2}) scale(${zoom}) translate(${-RADAR_VIEWBOX_WIDTH / 2} ${-RADAR_VIEWBOX_HEIGHT / 2})`}
              >
                {/* Concentric subtle radar grid rings (aesthetic coordinate frame only) */}
                <circle
                  cx={RADAR_VIEWBOX_WIDTH / 2}
                  cy={RADAR_VIEWBOX_HEIGHT / 2}
                  r="195"
                  fill="url(#unloop-radar-bg)"
                  stroke="#E5D5DA"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <circle
                  cx={RADAR_VIEWBOX_WIDTH / 2}
                  cy={RADAR_VIEWBOX_HEIGHT / 2}
                  r="125"
                  fill="none"
                  stroke="#E5D5DA"
                  strokeWidth="1"
                  strokeOpacity="0.7"
                />

                {/* Isolated claim groups — NO edges drawn between distinct groups */}
                {layout.map((node) => {
                  const group = groupMap.get(node.groupId);
                  if (!group) return null;
                  const isSelected = selectedGroupId === group.id;

                  return (
                    <g key={group.id} data-group-id={group.id}>
                      {/* Orbit guide ring around this single claim group */}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={node.radius + 24}
                        fill="none"
                        stroke={isSelected ? '#B85C7C' : '#E5D5DA'}
                        strokeWidth={isSelected ? 1.25 : 1}
                        strokeDasharray="3 4"
                      />

                      {/* Anonymous satellite lines and nodes strictly belonging to this group */}
                      {node.satellitePositions.map((sat, idx) => (
                        <g key={`${group.id}-sat-${idx}`} aria-hidden="true">
                          <line
                            x1={node.x}
                            y1={node.y}
                            x2={sat.x}
                            y2={sat.y}
                            stroke={isSelected ? '#681332' : '#B85C7C'}
                            strokeOpacity={isSelected ? 0.5 : 0.35}
                            strokeWidth="1"
                          />
                          <circle
                            cx={sat.x}
                            cy={sat.y}
                            r={isSelected ? 4.2 : 3.5}
                            fill={isSelected ? '#681332' : '#B85C7C'}
                            fillOpacity={isSelected ? 0.92 : 0.72}
                          />
                        </g>
                      ))}

                      {/* Overflow indicator when occurrence_count exceeds visible satellite cap */}
                      {node.overflowCount > 0 && (
                        <text
                          x={node.x + node.radius + 26}
                          y={node.y - node.radius + 4}
                          fontSize="10"
                          fontFamily="'DM Sans', sans-serif"
                          fill="#4E0E26"
                          fontWeight="600"
                        >
                          +{node.overflowCount}
                        </text>
                      )}

                      {/* Subtle burgundy pulse ring strictly on repeated or selected claim groups */}
                      {(group.repeatedClaim || isSelected) && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={node.radius + 8}
                          fill="none"
                          stroke="#681332"
                          strokeWidth={isSelected ? 1.6 : 1}
                          className="animate-radar-pulse pointer-events-none"
                        />
                      )}

                      {/* Interactive central claim-group node */}
                      <g
                        role="button"
                        tabIndex={0}
                        aria-label={`Select claim group ${group.shortSignature}, ${group.occurrenceCount} occurrences, ${group.repeatedClaim ? 'repeated claim' : 'single occurrence'}, regulatory key ${group.regulatoryKey ?? 'Unmapped'}`}
                        aria-pressed={isSelected}
                        onClick={() => onSelectGroup(group.id)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            onSelectGroup(group.id);
                          }
                        }}
                        className="cursor-pointer focus:outline-none focus-visible:opacity-90"
                      >
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={node.radius}
                          fill={
                            isSelected
                              ? '#681332'
                              : group.repeatedClaim
                                ? '#8C2349'
                                : '#FFFCF9'
                          }
                          stroke={isSelected ? '#251C21' : group.repeatedClaim ? '#681332' : '#B85C7C'}
                          strokeWidth={isSelected ? 2.5 : 1.5}
                          className="transition-colors duration-150"
                        />
                        <text
                          x={node.x}
                          y={node.y - 1}
                          textAnchor="middle"
                          fontSize="16"
                          fontFamily="'DM Sans', sans-serif"
                          fontWeight="600"
                          fill={isSelected || group.repeatedClaim ? '#F8F4EE' : '#251C21'}
                        >
                          {group.occurrenceCount}
                        </text>
                        <text
                          x={node.x}
                          y={node.y + 12}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontFamily="'DM Sans', sans-serif"
                          fill={isSelected || group.repeatedClaim ? '#EED6DF' : '#78656E'}
                        >
                          {group.occurrenceCount === 1 ? 'record' : 'records'}
                        </text>
                      </g>

                      {/* Clean unboxed caption beneath node */}
                      <text
                        x={node.x}
                        y={node.y + node.radius + 42}
                        textAnchor="middle"
                        fontSize="11"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                        fill="#251C21"
                        fontWeight={isSelected ? '600' : '400'}
                      >
                        {group.shortSignature}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + node.radius + 56}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontFamily="'DM Sans', sans-serif"
                        fill="#78656E"
                      >
                        {group.mappedAuthority ?? group.regulatoryKey ?? t.influenceNetwork.details.unmapped}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </div>
      ) : (
        /* Accessible list alternative */
        <div className="overflow-x-auto rounded-lg border border-[#E5D5DA]">
          <table className="w-full border-collapse text-left font-body text-[13.5px]">
            <thead className="border-b border-[#E5D5DA] bg-[#F8F4EE] text-[12px] text-[#5C4A52]">
              <tr>
                <th className="px-4 py-3 font-semibold">Claim signature</th>
                <th className="px-4 py-3 font-semibold">Regulatory key</th>
                <th className="px-4 py-3 font-semibold text-right">Occurrences</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5D5DA]/80 bg-[#FFFCF9]">
              {groups.map((group) => {
                const isSelected = selectedGroupId === group.id;
                return (
                  <tr
                    key={group.id}
                    className={isSelected ? 'bg-[#EED6DF]/25' : 'hover:bg-[#F8F4EE]/60'}
                  >
                    <td className="px-4 py-3 font-mono text-[12.5px] text-[#251C21] whitespace-nowrap">
                      {group.shortSignature}
                    </td>
                    <td className="px-4 py-3 text-[#5C4A52]">
                      {group.regulatoryKey ?? t.influenceNetwork.details.unmapped}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[#251C21] tabular-nums">
                      {group.occurrenceCount}
                    </td>
                    <td className="px-4 py-3 text-[#5C4A52] whitespace-nowrap">
                      {group.repeatedClaim
                        ? t.influenceNetwork.details.repeatedStatus
                        : t.influenceNetwork.details.singleStatus}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectGroup(group.id)}
                        className="cursor-pointer font-medium text-[#681332] hover:underline whitespace-nowrap"
                      >
                        {isSelected ? 'Selected' : 'Inspect'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
