import type {PersuasionKey} from '@/src/types/persuasion';
import {
  TECHNIQUE_DEFINITIONS,
  TECHNIQUE_HIGHLIGHT_STYLE,
} from '@/src/utils/persuasionViewModel';

interface TriggerLegendProps {
  activeTechniqueKeys: PersuasionKey[];
  onSelectTechnique: (key: PersuasionKey) => void;
}

/**
 * Accessible colour legend mapping each persuasion technique to its
 * consistent trigger highlight colour. Clicking focuses that technique card.
 */
export function TriggerLegend({activeTechniqueKeys, onSelectTechnique}: TriggerLegendProps) {
  const activeSet = new Set(activeTechniqueKeys);

  return (
    <ul
      aria-label="Persuasion trigger legend"
      className="flex flex-wrap gap-x-4 gap-y-2 font-body text-[12.5px]"
    >
      {TECHNIQUE_DEFINITIONS.filter((def) => activeSet.has(def.key)).map((def) => {
        const style = TECHNIQUE_HIGHLIGHT_STYLE[def.key];
        return (
          <li key={def.key}>
            <button
              type="button"
              onClick={() => onSelectTechnique(def.key)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[#5C4A52] hover:text-[#681332] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
            >
              <span
                className={`inline-block h-2.5 w-2.5 rounded-sm ${style.swatch}`}
                aria-hidden="true"
              />
              <span>{def.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
