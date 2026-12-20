import {useRef} from 'react';
import {DISCOVER_COPY} from '@/src/constants/roadmapContent';
import {useReducedMotion} from '@/src/hooks/useReducedMotion';
import {useEditorialReveal} from '@/src/hooks/useScrollAnimation';

/**
 * Refined editorial section illustrating how persuasive cues inside an advertisement
 * can be identified and connected to supporting evidence.
 */
export function DiscoverSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEditorialReveal(sectionRef, prefersReducedMotion);

  return (
    <section
      id="discover"
      ref={sectionRef}
      aria-labelledby="discover-heading"
      className="relative w-full border-t border-[#E5D5DA]/80 bg-[#FFFCF9] py-18 md:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-16"
    >
      <div className="mx-auto grid w-full max-w-[1160px] grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-16">
        {/* Left: Editorial narrative */}
        <div data-scroll-reveal className="lg:col-span-5 text-left">
          <h2
            id="discover-heading"
            className="font-editorial text-[2.1rem] sm:text-[2.45rem] lg:text-[2.7rem] font-medium leading-[1.15] tracking-[-0.015em] text-[#251C21]"
          >
            {DISCOVER_COPY.heading}
          </h2>
          <p className="mt-2 font-editorial italic text-[1.5rem] sm:text-[1.75rem] font-normal leading-[1.25] text-[#681332]">
            {DISCOVER_COPY.subheading}
          </p>
          <div className="mt-6 h-[1px] w-16 bg-[#B85C7C]/55" aria-hidden="true" />
          <p className="mt-6 font-body text-[16px] md:text-[17.5px] leading-[1.75] text-[#78656E] max-w-[500px]">
            {DISCOVER_COPY.description}
          </p>
        </div>

        {/* Right: Conceptual editorial illustration of advertisement examination */}
        <div data-scroll-reveal className="lg:col-span-7">
          <figure className="unloop-illustration-sheet rounded-2xl p-4 sm:p-6 lg:p-7">
            <svg
              viewBox="0 0 640 410"
              role="img"
              aria-label="Conceptual editorial illustration showing an advertisement being examined for urgency, scarcity, social proof, and supporting evidence"
              className="block w-full h-auto"
            >
              <defs>
                <linearGradient id="discover-lens-tint" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#EED6DF" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#F8F4EE" stopOpacity="0.22" />
                </linearGradient>
                <linearGradient id="discover-connector" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#681332" stopOpacity="0.78" />
                  <stop offset="100%" stopColor="#B85C7C" stopOpacity="0.58" />
                </linearGradient>
                <clipPath id="discover-lens-clip">
                  <circle cx="292" cy="198" r="78" />
                </clipPath>
              </defs>

              {/* Subtle archival grid background */}
              <rect x="0" y="0" width="640" height="410" rx="12" fill="#FFFCF9" />
              <path
                d="M0 82 H640 M0 164 H640 M0 246 H640 M0 328 H640 M128 0 V410 M256 0 V410 M384 0 V410 M512 0 V410"
                stroke="#E5D5DA"
                strokeWidth="0.6"
                strokeOpacity="0.42"
              />

              {/* Subtle square pixel echoes along outer corners */}
              <rect x="28" y="34" width="8" height="8" rx="1" fill="#EED6DF" />
              <rect x="42" y="46" width="5" height="5" rx="1" fill="#B85C7C" fillOpacity="0.35" />
              <rect x="598" y="352" width="8" height="8" rx="1" fill="#681332" fillOpacity="0.22" />
              <rect x="582" y="366" width="5" height="5" rx="1" fill="#B85C7C" fillOpacity="0.32" />

              {/* Left sheet: Sample advertisement layout being investigated */}
              <g>
                {/* Delicate offset backing paper */}
                <rect
                  x="62"
                  y="56"
                  width="290"
                  height="304"
                  rx="10"
                  fill="#F8F4EE"
                  stroke="#E5D5DA"
                  strokeWidth="1"
                />
                {/* Primary advertisement sheet */}
                <rect
                  x="76"
                  y="44"
                  width="290"
                  height="304"
                  rx="10"
                  fill="#FFFFFF"
                  stroke="#E5D5DA"
                  strokeWidth="1.2"
                />
                {/* Subtle image block inside advertisement */}
                <rect x="98" y="68" width="246" height="92" rx="6" fill="#F8F4EE" />
                <path
                  d="M142 138 L184 98 L218 128 L252 104 L296 138 Z"
                  fill="#EED6DF"
                  fillOpacity="0.78"
                />
                <circle cx="286" cy="92" r="10" fill="#B85C7C" fillOpacity="0.28" />

                {/* Highlighted phrase 1: Urgency */}
                <rect x="98" y="178" width="128" height="22" rx="4" fill="#EED6DF" fillOpacity="0.9" />
                <text
                  x="108"
                  y="193"
                  fill="#681332"
                  fontFamily="DM Sans, sans-serif"
                  fontSize="11.5"
                  fontWeight="600"
                >
                  Offer ends tonight
                </text>

                {/* Neutral body lines */}
                <rect x="98" y="210" width="224" height="6" rx="3" fill="#E5D5DA" fillOpacity="0.85" />
                <rect x="98" y="224" width="194" height="6" rx="3" fill="#E5D5DA" fillOpacity="0.65" />

                {/* Highlighted phrase 2: Scarcity */}
                <rect x="98" y="246" width="114" height="22" rx="4" fill="#EED6DF" fillOpacity="0.72" />
                <text
                  x="108"
                  y="261"
                  fill="#681332"
                  fontFamily="DM Sans, sans-serif"
                  fontSize="11.5"
                  fontWeight="600"
                >
                  Only a few left
                </text>

                {/* Highlighted phrase 3: Social proof */}
                <rect x="98" y="280" width="152" height="22" rx="4" fill="#F8F4EE" stroke="#B85C7C" strokeWidth="0.9" />
                <text
                  x="108"
                  y="295"
                  fill="#251C21"
                  fontFamily="DM Sans, sans-serif"
                  fontSize="11"
                  fontWeight="500"
                >
                  Trending across buyers
                </text>

                {/* Editorial call-to-action bar on sample ad */}
                <rect x="98" y="315" width="96" height="18" rx="4" fill="#251C21" fillOpacity="0.1" />
                <rect x="114" y="322" width="64" height="4" rx="2" fill="#78656E" fillOpacity="0.5" />
              </g>

              {/* Editorial magnifying lens inspecting the ad */}
              <g>
                {/* Handle */}
                <path
                  d="M348 256 L398 308"
                  stroke="#681332"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeOpacity="0.88"
                />
                <path
                  d="M352 260 L392 302"
                  stroke="#B85C7C"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeOpacity="0.55"
                />
                {/* Soft rose-tinted glass */}
                <circle
                  cx="292"
                  cy="198"
                  r="78"
                  fill="url(#discover-lens-tint)"
                />
                {/* Magnified hairline detail lines inside lens */}
                <g clipPath="url(#discover-lens-clip)">
                  <circle cx="292" cy="198" r="62" fill="none" stroke="#681332" strokeWidth="0.7" strokeOpacity="0.22" />
                  <path
                    d="M228 190 H356"
                    stroke="#B85C7C"
                    strokeWidth="0.75"
                    strokeDasharray="3 4"
                    strokeOpacity="0.45"
                  />
                  <path
                    d="M292 132 V264"
                    stroke="#B85C7C"
                    strokeWidth="0.75"
                    strokeDasharray="3 4"
                    strokeOpacity="0.45"
                  />
                </g>
                {/* Outer burgundy frame */}
                <circle cx="292" cy="198" r="78" fill="none" stroke="#681332" strokeWidth="4.2" />
                <circle cx="292" cy="198" r="71" fill="none" stroke="#EED6DF" strokeWidth="1.2" />
                {/* Subtle specular arc */}
                <path
                  d="M242 162 A62 62 0 0 1 286 138"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeOpacity="0.68"
                />
              </g>

              {/* Connecting threads from examined phrases to evidence margin notes */}
              <g fill="none" stroke="url(#discover-connector)" strokeWidth="1.4" strokeDasharray="4 4">
                <path d="M226 189 C 318 189, 368 96, 424 96" />
                <path d="M212 257 C 316 257, 362 184, 424 184" />
                <path d="M250 291 C 330 291, 368 272, 424 272" />
              </g>

              {/* Small anchor dots at phrase connection points */}
              <g>
                <circle cx="226" cy="189" r="3.5" fill="#681332" />
                <circle cx="212" cy="257" r="3.5" fill="#B85C7C" />
                <circle cx="250" cy="291" r="3.5" fill="#681332" />
              </g>

              {/* Right margin annotations — clean archival typography */}
              <g>
                {/* Annotation 1: Urgency */}
                <circle cx="424" cy="96" r="4.5" fill="#681332" />
                <line x1="436" y1="112" x2="582" y2="112" stroke="#E5D5DA" strokeWidth="1" />
                <text
                  x="436"
                  y="92"
                  fill="#681332"
                  fontFamily="Playfair Display, Georgia, serif"
                  fontSize="15"
                  fontWeight="600"
                >
                  Urgency signal
                </text>
                <text
                  x="436"
                  y="129"
                  fill="#78656E"
                  fontFamily="DM Sans, sans-serif"
                  fontSize="11.5"
                >
                  Time-pressure wording flagged
                </text>

                {/* Annotation 2: Scarcity */}
                <circle cx="424" cy="184" r="4.5" fill="#B85C7C" />
                <line x1="436" y1="200" x2="582" y2="200" stroke="#E5D5DA" strokeWidth="1" />
                <text
                  x="436"
                  y="180"
                  fill="#251C21"
                  fontFamily="Playfair Display, Georgia, serif"
                  fontSize="15"
                  fontWeight="600"
                >
                  Scarcity claim
                </text>
                <text
                  x="436"
                  y="217"
                  fill="#78656E"
                  fontFamily="DM Sans, sans-serif"
                  fontSize="11.5"
                >
                  Availability requires verification
                </text>

                {/* Annotation 3: Evidence Link */}
                <circle cx="424" cy="272" r="4.5" fill="#681332" />
                <line x1="436" y1="288" x2="582" y2="288" stroke="#E5D5DA" strokeWidth="1" />
                <text
                  x="436"
                  y="268"
                  fill="#681332"
                  fontFamily="Playfair Display, Georgia, serif"
                  fontSize="15"
                  fontWeight="600"
                >
                  Evidence context
                </text>
                <text
                  x="436"
                  y="305"
                  fill="#78656E"
                  fontFamily="DM Sans, sans-serif"
                  fontSize="11.5"
                >
                  Claims mapped to open sources
                </text>
              </g>

              {/* Soft vertical rose accent rule beneath margin notes */}
              <g transform="translate(436, 336)">
                <rect x="0" y="0" width="7" height="7" rx="1" fill="#681332" fillOpacity="0.8" />
                <rect x="13" y="0" width="7" height="7" rx="1" fill="#B85C7C" fillOpacity="0.7" />
                <rect x="26" y="0" width="7" height="7" rx="1" fill="#EED6DF" />
                <text
                  x="44"
                  y="7"
                  fill="#78656E"
                  fontFamily="DM Sans, sans-serif"
                  fontSize="10.5"
                  letterSpacing="0.06em"
                >
                  Conceptual overview
                </text>
              </g>
            </svg>
            <figcaption className="mt-3 pt-3 border-t border-[#E5D5DA]/75 text-center font-editorial italic text-[13px] text-[#78656E]">
              Fig. 1 — Examining persuasive language alongside available evidence before deciding.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
