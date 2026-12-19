
import { useState } from "react";
import {
  Clock3,
  Box,
  AlarmClock,
  Users,
  Heart,
  Tags,
  ChevronDown,
  Brain,
  Sparkles,
  Network,
} from "lucide-react";
import "./Psychology.css";

const factors = [
  {
    id: "urgency",
    title: "Urgency",
    icon: Clock3,
    summary: "Creates pressure to act before thinking carefully.",
    evidence: ['"Only 10 minutes left"', '"Offer ends tonight"'],
    explanation:
      "Time limits can make a decision feel immediate. Check whether the deadline is genuine and whether you have enough information to decide.",
  },
  {
    id: "scarcity",
    title: "Scarcity",
    icon: Box,
    summary: "Suggests that an item or opportunity is running out.",
    evidence: ['"Only 2 left in stock"', '"Limited availability"'],
    explanation:
      "Low-stock messages can increase perceived value. Look for clear evidence that the stated limitation is real.",
  },
  {
    id: "fomo",
    title: "FOMO",
    icon: AlarmClock,
    summary: "Uses the possibility of missing out to influence a choice.",
    evidence: ['"Don\'t miss out"', '"Last chance to get yours"'],
    explanation:
      "Fear of missing out can push people to act quickly. Pause and consider whether the offer is useful to you independently of the deadline.",
  },
  {
    id: "social-proof",
    title: "Social Proof",
    icon: Users,
    summary: "Uses other people's actions or opinions as reassurance.",
    evidence: ['"Bestseller"', '"Join 20,000 happy customers"'],
    explanation:
      "Popularity claims can make an option seem safer or more desirable. Check whether reviews, numbers, and endorsements are verifiable.",
  },
  {
    id: "emotional-appeal",
    title: "Emotional Appeal",
    icon: Heart,
    summary: "Connects the offer with feelings, identity, or aspirations.",
    evidence: ['"You deserve better"', '"Make every moment special"'],
    explanation:
      "Emotional language can shape how an offer feels. Separate the emotional message from the product's actual features and value.",
  },
  {
    id: "fake-discount",
    title: "Fake Discount",
    icon: Tags,
    summary: "Makes a price reduction look more attractive than it may be.",
    evidence: ['"Was ₹4,999, now ₹1,999"', '"70% OFF"'],
    explanation:
      "A discount is only meaningful when the original price is genuine. Compare prices across sellers and check the product's usual selling price.",
  },
];

export default function Psychology() {
  const [activeFactor, setActiveFactor] = useState("urgency");

  const selected = factors.find(
    (factor) => factor.id === activeFactor
  );

  return (
    <main className="psychology-page">
      <section className="psychology-hero">
        <span className="psychology-eyebrow">
          <Brain size={16} />
          UNDERSTAND THE INFLUENCE
        </span>

        <h1>Psychological Behaviour</h1>

        <p>
          Explore how advertisements use psychological techniques
          to influence what people notice, feel, and choose.
        </p>
      </section>

      <section
        className="psychology-dashboard"
        aria-label="Psychological influence overview"
      >
        {/* Influence score */}
        <div className="psychology-score-row">
          <div
            className="psychology-score-ring"
            aria-label="Sample score 84 out of 100"
          >
            <div className="psychology-score-inner">
              <strong>84</strong>
              <span>OUT OF 100</span>
            </div>
          </div>

          <div className="psychology-score-copy">
            <span className="psychology-kicker">
              SAMPLE ANALYSIS
            </span>

            <h2>Psychological Influence Index</h2>

            <p className="psychology-intensity">
              High influence intensity
            </p>

            <p className="psychology-sample-note">
              Illustrative score — not a live analysis
            </p>
          </div>
        </div>

        {/* Six psychological factors */}
        <div className="psychology-factor-grid">
          {factors.map((factor) => {
            const Icon = factor.icon;
            const isActive = activeFactor === factor.id;

            return (
              <button
                className={`psychology-factor-card ${
                  isActive ? "active" : ""
                }`}
                key={factor.id}
                type="button"
                onClick={() => setActiveFactor(factor.id)}
                aria-pressed={isActive}
              >
                <Icon size={27} strokeWidth={1.9} />

                <span>{factor.title}</span>

                <ChevronDown
                  className="psychology-card-chevron"
                  size={16}
                />
              </button>
            );
          })}
        </div>

        {/* Animated Influence Network */}
        <section
          className="psychology-network"
          aria-label="Animated influence network"
        >
          <div
            className="psychology-network-art"
            aria-hidden="true"
          >
            <span className="network-line network-line-one" />
            <span className="network-line network-line-two" />
            <span className="network-line network-line-three" />
            <span className="network-line network-line-four" />

            <span className="network-node network-node-top">
              <Brain size={17} />
            </span>

            <span className="network-node network-node-left">
              <Heart size={15} />
            </span>

            <span className="network-node network-node-right">
              <Users size={15} />
            </span>

            <span className="network-node network-node-bottom">
              <Sparkles size={15} />
            </span>

            <span className="network-node network-node-center">
              <Network size={20} />
            </span>
          </div>

          <div className="psychology-network-copy">
            <h3>Animated Influence Network</h3>

            <p>
              See how psychological triggers connect and
              reinforce one another.
            </p>
          </div>
        </section>

        {/* Explore button */}
        <button
          className="psychology-explore-button"
          type="button"
          onClick={() =>
            setActiveFactor("emotional-appeal")
          }
        >
          Explore Emotional Appeal
          <span aria-hidden="true">→</span>
        </button>

        <p className="psychology-helper">
          Select a factor to view example evidence and
          understand how it can influence a decision.
        </p>

        {/* Selected factor information */}
        <div className="psychology-evidence" aria-live="polite">
          <div className="psychology-evidence-heading">
            <div>
              <span className="psychology-kicker">
                SELECTED INFLUENCE
              </span>

              <h3>{selected.title}</h3>
            </div>

            <Sparkles size={21} />
          </div>

          <p className="psychology-factor-summary">
            {selected.summary}
          </p>

          <h4>Example triggering words</h4>

          <div className="psychology-quote-list">
            {selected.evidence.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>

          <h4>Why it matters</h4>

          <p className="psychology-explanation">
            {selected.explanation}
          </p>
        </div>
      </section>
    </main>
  );
}
