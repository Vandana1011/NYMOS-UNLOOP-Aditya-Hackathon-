
import { useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Clock,
  Users,
  Heart,
  Tags,
  ChevronDown,
  ShoppingBag,
  Brain,
} from "lucide-react";
import "./DecisionCentre.css";

const warnings = [
  {
    id: "urgency",
    title: "Urgency pressure",
    icon: Clock,
    severity: "High",
    description:
      "The advertisement uses time pressure to encourage a quick decision.",
    evidence: '"Offer ends tonight"',
  },
  {
    id: "social-proof",
    title: "Social proof",
    icon: Users,
    severity: "Medium",
    description:
      "Popularity claims may influence the buyer's confidence.",
    evidence: '"Join thousands of happy customers"',
  },
  {
    id: "emotional",
    title: "Emotional appeal",
    icon: Heart,
    severity: "Medium",
    description:
      "Emotional language is used to make the offer feel personally important.",
    evidence: '"You deserve the best"',
  },
  {
    id: "discount",
    title: "Discount claim",
    icon: Tags,
    severity: "High",
    description:
      "The displayed discount should be checked against the product's usual price.",
    evidence: '"70% OFF"',
  },
];

const questions = [
  "Do I actually need this product?",
  "Have I compared its price with other sellers?",
  "Is the deadline or limited-stock claim genuine?",
  "Have I checked independent reviews?",
  "Would I still buy this without the discount?",
];

export default function DecisionCentre() {
  const [expandedWarning, setExpandedWarning] = useState("urgency");
  const [checkedQuestions, setCheckedQuestions] = useState([]);

  const toggleQuestion = (question) => {
    setCheckedQuestions((previous) =>
      previous.includes(question)
        ? previous.filter((item) => item !== question)
        : [...previous, question]
    );
  };

  const progress = Math.round(
    (checkedQuestions.length / questions.length) * 100
  );

  return (
    <main className="decision-page">
      <section className="decision-hero">
        <span className="decision-eyebrow">
          <Brain size={16} />
          THINK BEFORE YOU CHOOSE
        </span>

        <h1>Decision Centre</h1>

        <p>
          Make informed decisions by understanding advertising
          influence, evaluating risks, and thinking beyond
          persuasive marketing.
        </p>
      </section>

      <section className="decision-dashboard">

        {/* Decision summary */}
        <div className="decision-summary">
          <div className="decision-summary-icon">
            <ShoppingBag size={27} />
          </div>

          <div className="decision-summary-content">
            <span className="decision-label">
              DECISION SUMMARY
            </span>

            <h2>Advertisement Analysis</h2>

            <p>
              Sample analysis showing how to evaluate a
              promotional offer before making a purchase.
            </p>

            <span className="decision-demo-tag">
              Illustrative example
            </span>
          </div>
        </div>

        {/* Risk indicator */}
        <section className="decision-risk-section">
          <div className="decision-section-heading">
            <div>
              <span className="decision-label">
                OVERALL ASSESSMENT
              </span>
              <h2>Influence Risk</h2>
            </div>

            <ShieldAlert size={25} />
          </div>

          <div className="decision-risk-content">
            <div className="decision-risk-meter">
              <div className="decision-risk-circle">
                <strong>72</strong>
                <span>OUT OF 100</span>
              </div>
            </div>

            <div className="decision-risk-details">
              <span className="decision-risk-level">
                Elevated influence
              </span>

              <p>
                Several persuasive techniques appear in this
                illustrative advertisement.
              </p>

              <div className="decision-risk-track">
                <span />
              </div>

              <small>
                Sample score — not a verified product risk rating.
              </small>
            </div>
          </div>
        </section>

        {/* Warnings */}
        <section className="decision-section">
          <div className="decision-section-heading">
            <div>
              <span className="decision-label">
                BE AWARE
              </span>
              <h2>Influence Warnings</h2>
            </div>

            <AlertTriangle size={24} />
          </div>

          <p className="decision-section-description">
            These are example warning signs to check when
            evaluating an advertisement.
          </p>

          <div className="decision-warning-list">
            {warnings.map((warning) => {
              const Icon = warning.icon;
              const isOpen = expandedWarning === warning.id;

              return (
                <div
                  className={`decision-warning ${
                    isOpen ? "expanded" : ""
                  }`}
                  key={warning.id}
                >
                  <button
                    type="button"
                    className="decision-warning-button"
                    onClick={() =>
                      setExpandedWarning(
                        isOpen ? null : warning.id
                      )
                    }
                    aria-expanded={isOpen}
                  >
                    <span className="decision-warning-icon">
                      <Icon size={21} />
                    </span>

                    <span className="decision-warning-title">
                      {warning.title}
                    </span>

                    <span
                      className={`decision-severity ${
                        warning.severity.toLowerCase()
                      }`}
                    >
                      {warning.severity}
                    </span>

                    <ChevronDown
                      className="decision-chevron"
                      size={18}
                    />
                  </button>

                  {isOpen && (
                    <div className="decision-warning-details">
                      <p>{warning.description}</p>

                      <div className="decision-evidence">
                        <strong>Example evidence:</strong>
                        <span>{warning.evidence}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Pros and cons */}
        <section className="decision-section">
          <div className="decision-section-heading">
            <div>
              <span className="decision-label">
                EVALUATE THE OFFER
              </span>
              <h2>Pros and Cons</h2>
            </div>
          </div>

          <div className="decision-pros-cons">
            <div className="decision-pros">
              <h3>
                <CheckCircle2 size={20} />
                Potential benefits
              </h3>

              <ul>
                <li>May offer a lower purchase price.</li>
                <li>Could meet a genuine product need.</li>
                <li>May provide useful features or convenience.</li>
              </ul>
            </div>

            <div className="decision-cons">
              <h3>
                <XCircle size={20} />
                Things to check
              </h3>

              <ul>
                <li>Verify the original price.</li>
                <li>Check whether the deadline is genuine.</li>
                <li>Look for independent product reviews.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Decision checklist */}
        <section className="decision-checklist">
          <div className="decision-section-heading">
            <div>
              <span className="decision-label">
                BEFORE YOU BUY
              </span>
              <h2>Think It Through</h2>
            </div>

            <Lightbulb size={25} />
          </div>

          <p className="decision-section-description">
            Consider each question before making your final
            decision.
          </p>

          <div className="decision-progress">
            <div className="decision-progress-info">
              <span>Your review progress</span>
              <strong>
                {checkedQuestions.length}/{questions.length}
              </strong>
            </div>

            <div className="decision-progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="decision-question-list">
            {questions.map((question) => (
              <label
                className="decision-question"
                key={question}
              >
                <input
                  type="checkbox"
                  checked={checkedQuestions.includes(question)}
                  onChange={() => toggleQuestion(question)}
                />

                <span>{question}</span>
              </label>
            ))}
          </div>

          <div className="decision-guidance">
            <ShieldCheck size={23} />

            <div>
              <h3>
                {checkedQuestions.length === questions.length
                  ? "Review completed"
                  : "Take your time before deciding"}
              </h3>

              <p>
                {checkedQuestions.length === questions.length
                  ? "You have reviewed all the questions. Use the information you verified to make your decision."
                  : "A persuasive advertisement should not be the only reason behind your purchase."}
              </p>
            </div>
          </div>
        </section>

        <p className="decision-disclaimer">
          This page provides decision-support guidance.
          It does not verify an advertisement or guarantee
          that a product is safe, genuine, or good value.
        </p>
      </section>
    </main>
  );
}
