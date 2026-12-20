import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "react-i18next";
import { LanguageSelector } from "../components/common/LanguageSelector";
import { usePreferences } from "../context/PreferencesContext";
import "./Home.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Coordinates match the exact inflection points of the SVG winding path
 * (viewBox 0 0 700 1280) so circular HTML icon rings sit dead-center on the line
 * without ever distorting into stretched SVG ovals.
 */
const journeySteps = [
  { id: "understand", side: "left", xPct: 4.43, yPct: 26.48 },
  { id: "investigate", side: "right", xPct: 95.57, yPct: 45.31 },
  { id: "connect", side: "left", xPct: 4.43, yPct: 66.48 },
  { id: "decide", side: "right", xPct: 95.57, yPct: 87.5 },
];

const ROADMAP_PATH =
  "M350 55 C350 190 31 190 31 339 C31 470 669 450 669 580 C669 720 31 700 31 851 C31 990 669 980 669 1120 C669 1190 500 1210 350 1230";

function RoadmapIcon({ type }) {
  const common = {
    fill: "none",
    stroke: "#F8F4EE",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  return (
    <svg viewBox="0 0 48 48" className="roadmap-icon-art" aria-hidden="true">
      {type === "understand" && (
        <g {...common}>
          <path d="M5 24s7-12 19-12 19 12 19 12-7 12-19 12S5 24 5 24Z" />
          <circle cx="24" cy="24" r="7" />
          <circle cx="24" cy="24" r="2.5" fill="#F8F4EE" />
        </g>
      )}

      {type === "investigate" && (
        <g {...common}>
          <circle cx="20" cy="20" r="11" />
          <path d="m28 28 10 10" />
          <path d="m15 20 4 4 7-8" />
        </g>
      )}

      {type === "connect" && (
        <g {...common}>
          <path d="m12 14 24 0M12 14l12 23M36 14 24 37" />
          <circle cx="12" cy="14" r="5" fill="#F8F4EE" />
          <circle cx="36" cy="14" r="5" fill="#F8F4EE" />
          <circle cx="24" cy="37" r="5" fill="#F8F4EE" />
        </g>
      )}

      {type === "decide" && (
        <g {...common}>
          <path d="M24 5 39 11v11c0 10-6 17-15 21C15 39 9 32 9 22V11L24 5Z" />
          <path d="m16 24 6 6 11-12" />
        </g>
      )}
    </svg>
  );
}

function AnimatedRoadmap() {
  const { t } = useTranslation();
  const { reducedMotion } = usePreferences();
  const sectionRef = useRef(null);
  const pathRef = useRef(null);
  const iconRefs = useRef([]);
  const textRefs = useRef([]);
  const particleRefs = useRef([]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const path = pathRef.current;
      if (!section || !path) return;

      const prefersReduced =
        reducedMotion ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const totalLength = path.getTotalLength();

      if (prefersReduced) {
        gsap.set(path, { strokeDasharray: "none", strokeDashoffset: 0 });
        gsap.set(iconRefs.current, { opacity: 1, scale: 1 });
        gsap.set(textRefs.current, { opacity: 1, x: 0 });
        gsap.set(particleRefs.current, { opacity: 0 });
        return;
      }

      gsap.set(path, {
        strokeDasharray: totalLength,
        strokeDashoffset: totalLength,
      });

      // Keep nodes & copy visible enough while subtly animating on scroll
      gsap.set(iconRefs.current, { scale: 0.85, opacity: 0.25 });
      gsap.set(textRefs.current, {
        opacity: 0.25,
        x: (index) => (journeySteps[index].side === "left" ? 24 : -24),
      });
      gsap.set(particleRefs.current, { opacity: 0, scale: 0 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 72%",
          end: "bottom 82%",
          scrub: 1.1,
        },
      });

      timeline.to(
        path,
        { strokeDashoffset: 0, ease: "none", duration: 10 },
        0
      );

      const nodeProgress = [0.16, 0.38, 0.62, 0.84];
      nodeProgress.forEach((progress, index) => {
        const position = progress * 10;
        timeline.to(
          iconRefs.current[index],
          { opacity: 1, scale: 1, duration: 0.45 },
          position
        );
        timeline.to(
          textRefs.current[index],
          { opacity: 1, x: 0, duration: 0.55 },
          position + 0.12
        );
      });

      timeline.to(
        particleRefs.current,
        { opacity: 0.8, scale: 1, stagger: 0.02, duration: 0.35 },
        9.0
      );
      timeline.to(
        particleRefs.current,
        {
          opacity: 0,
          x: (index) => (index % 2 === 0 ? 1 : -1) * (15 + index * 2),
          y: (index) => -20 - index * 2,
          duration: 0.8,
          stagger: 0.012,
        },
        9.35
      );
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  const particles = Array.from({ length: 32 }, (_, index) => ({
    x: 350 + ((index * 17) % 70) - 35,
    y: 1200 + ((index * 13) % 36) - 18,
    size: 3 + (index % 4),
    color: ["#681332", "#B85C7C", "#EED6DF"][index % 3],
  }));

  return (
    <section
      className="journey-section"
      ref={sectionRef}
      aria-labelledby="journey-heading"
    >
      <div className="journey-heading">
        <p className="journey-eyebrow">{t("landing.journeyEyebrow")}</p>
        <h2 id="journey-heading">
          {t("landing.journeyTitleLine1")}
          <br />
          {t("landing.journeyTitleLine2")}
        </h2>
      </div>

      <div className="roadmap-layout">
        {/* Winding curve only — no stretched SVG circles */}
        <svg
          className="roadmap-svg"
          viewBox="0 0 700 1280"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="roadmap-track"
            d={ROADMAP_PATH}
            vectorEffect="non-scaling-stroke"
          />
          <path
            ref={pathRef}
            className="roadmap-progress"
            d={ROADMAP_PATH}
            vectorEffect="non-scaling-stroke"
          />

          {particles.map((particle, index) => (
            <rect
              key={index}
              ref={(element) => (particleRefs.current[index] = element)}
              x={particle.x}
              y={particle.y}
              width={particle.size}
              height={particle.size}
              fill={particle.color}
              className="roadmap-particle"
            />
          ))}
        </svg>

        <div className="roadmap-content">
          {journeySteps.map((step, index) => (
            <article
              key={step.id}
              className={`journey-step journey-step-${step.side} journey-step-${step.id}`}
              style={{
                "--node-x": `${step.xPct}%`,
                "--node-y": `${step.yPct}%`,
              }}
            >
              {/* True circular HTML icon ring centered cleanly on the curve */}
              <div
                className="journey-node-anchor"
                ref={(element) => (iconRefs.current[index] = element)}
              >
                <div className="journey-icon-ring">
                  <div className="journey-icon-circle">
                    <RoadmapIcon type={step.id} />
                  </div>
                </div>
              </div>

              {/* Readable copy positioned beside the circle, shielded from the line */}
              <div
                className="journey-step-copy"
                ref={(element) => (textRefs.current[index] = element)}
              >
                <h3>{t(`landing.steps.${step.id}.title`)}</h3>
                <p className="journey-description">
                  {t(`landing.steps.${step.id}.description`)}
                </p>
                <p className="journey-details">
                  {t(`landing.steps.${step.id}.details`)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="journey-closing">
        <h2>{t("landing.closingTitle")}</h2>
        <p>{t("landing.closingBody")}</p>
      </div>
    </section>
  );
}

function Footer() {
  const { t } = useTranslation();
  const [activeLegalKey, setActiveLegalKey] = useState(null);

  const legalKeys = ["privacy", "terms", "disclaimer"];

  return (
    <footer className="unloop-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <img src="/unloop-home-logo.png" alt="UNLOOP" />
          <h2>UNLOOP</h2>
          <p>{t("landing.footerTagline")}</p>
        </div>

        <div className="footer-column">
          <h3>{t("landing.explore")}</h3>
          <a href="#journey-heading">{t("landing.aboutLink")}</a>
          <a href="#journey-heading">{t("landing.howItWorksLink")}</a>
          <Link to="/demo/r3">R3 Sample Demo</Link>
          <Link to="/login">{t("landing.login")}</Link>
          <Link to="/register">{t("landing.signUp")}</Link>
        </div>

        <div className="footer-column">
          <h3>{t("landing.legal")}</h3>
          {legalKeys.map((key) => (
            <button
              type="button"
              key={key}
              onClick={() => setActiveLegalKey(key)}
            >
              {t(`landing.legalItems.${key}.title`)}
            </button>
          ))}
        </div>

        <div className="footer-credit">
          <span>{t("landing.designedBy")}</span>
          <h3>TEAM NYMOS</h3>
          <p>{t("landing.hackathon")}</p>
          <p>{t("landing.duration")}</p>
        </div>
      </div>

      <div className="footer-bottom">{t("footer.copyright")}</div>

      {activeLegalKey && (
        <div
          className="legal-modal-backdrop"
          onClick={() => setActiveLegalKey(null)}
          role="presentation"
        >
          <section
            className="legal-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="legal-modal-close"
              aria-label={t("landing.closeDialog")}
              onClick={() => setActiveLegalKey(null)}
            >
              ×
            </button>
            <h2 id="legal-modal-title">
              {t(`landing.legalItems.${activeLegalKey}.title`)}
            </h2>
            <p>{t(`landing.legalItems.${activeLegalKey}.body`)}</p>
          </section>
        </div>
      )}
    </footer>
  );
}

export default function Home() {
  const { t } = useTranslation();

  return (
    <main className="home-page">
      <div className="home-hero-band">
        <div className="home-lang-float">
          <LanguageSelector />
        </div>

        <section className="home-hero">
          <img
            src="/unloop-home-logo.png"
            alt="UNLOOP"
            className="home-logo-art"
          />

          <h1>{t("landing.heroTitle")}</h1>

          <p className="home-tagline">{t("landing.heroTagline")}</p>

          <div className="home-auth-options">
            <Link to="/login" className="home-login-button">
              {t("landing.login")}
            </Link>

            <Link to="/register" className="home-signup-button">
              {t("landing.signUp")}
            </Link>
          </div>
        </section>
      </div>

      <AnimatedRoadmap />
      <Footer />
    </main>
  );
}
