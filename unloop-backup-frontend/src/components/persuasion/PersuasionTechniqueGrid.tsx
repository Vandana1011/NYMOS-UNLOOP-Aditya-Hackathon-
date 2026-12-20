import {PersuasionTechniqueCard} from '@/src/components/persuasion/PersuasionTechniqueCard';
import {useLanguage} from '@/src/context/LanguageContext';
import type {
  PersuasionKey,
  PersuasionTechniqueDetail,
  PriceAnchorEvidenceModel,
} from '@/src/types/persuasion';

interface PersuasionTechniqueGridProps {
  techniques: PersuasionTechniqueDetail[];
  expandedKey: PersuasionKey | null;
  onToggleKey: (key: PersuasionKey) => void;
  priceAnchor: PriceAnchorEvidenceModel;
}

/**
 * Responsive grid of the six UNLOOP persuasion technique analysis cards.
 */
export function PersuasionTechniqueGrid({
  techniques,
  expandedKey,
  onToggleKey,
  priceAnchor,
}: PersuasionTechniqueGridProps) {
  const {t} = useLanguage();

  return (
    <section aria-labelledby="techniques-grid-heading" className="space-y-4">
      <h2
        id="techniques-grid-heading"
        className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
      >
        {t.psychologicalBehaviour.techniquesHeading}
      </h2>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {techniques.map((technique) => (
          <PersuasionTechniqueCard
            key={technique.key}
            technique={technique}
            isExpanded={expandedKey === technique.key}
            onToggle={() => onToggleKey(technique.key)}
            priceAnchor={technique.key === 'fake_discount' ? priceAnchor : undefined}
          />
        ))}
      </div>
    </section>
  );
}
