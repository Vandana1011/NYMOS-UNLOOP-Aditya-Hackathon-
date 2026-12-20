import { apiRequest, isBackendConfigured } from "@/services/apiClient";
import type { InvestigationResult } from "@/types/investigation";

/**
 * Hybrid ML + LLM + RAG Investigation API adapter (ADR-017, ADR-021).
 * Endpoints are placeholders pending final backend contract freeze.
 * URL fetching MUST be performed SSRF-safely on the backend.
 */
const INVESTIGATION_ENDPOINTS = {
  screenshot: "/investigations/screenshot",
  url: "/investigations/url",
  text: "/investigations/text",
} as const;

export interface OptionalProductImages {
  frontImage?: File | null;
  backImage?: File | null;
}

export function isInvestigationBackendReady(): boolean {
  return isBackendConfigured();
}

export async function submitScreenshotInvestigation(
  file: File,
  extras?: OptionalProductImages
): Promise<InvestigationResult> {
  const formData = new FormData();
  formData.append("file", file);
  if (extras?.frontImage) formData.append("frontImage", extras.frontImage);
  if (extras?.backImage) formData.append("backImage", extras.backImage);
  return apiRequest<InvestigationResult>(INVESTIGATION_ENDPOINTS.screenshot, {
    method: "POST",
    body: formData,
    timeoutMs: 25_000,
  });
}

export async function submitUrlInvestigation(
  url: string,
  extras?: OptionalProductImages
): Promise<InvestigationResult> {
  if (extras?.frontImage || extras?.backImage) {
    const formData = new FormData();
    formData.append("url", url);
    if (extras.frontImage) formData.append("frontImage", extras.frontImage);
    if (extras.backImage) formData.append("backImage", extras.backImage);
    return apiRequest<InvestigationResult>(INVESTIGATION_ENDPOINTS.url, {
      method: "POST",
      body: formData,
      timeoutMs: 25_000,
    });
  }
  return apiRequest<InvestigationResult>(INVESTIGATION_ENDPOINTS.url, {
    method: "POST",
    body: JSON.stringify({ url }),
    timeoutMs: 20_000,
  });
}

export async function submitTextInvestigation(
  text: string,
  extras?: OptionalProductImages
): Promise<InvestigationResult> {
  if (extras?.frontImage || extras?.backImage) {
    const formData = new FormData();
    formData.append("text", text);
    if (extras.frontImage) formData.append("frontImage", extras.frontImage);
    if (extras.backImage) formData.append("backImage", extras.backImage);
    return apiRequest<InvestigationResult>(INVESTIGATION_ENDPOINTS.text, {
      method: "POST",
      body: formData,
      timeoutMs: 25_000,
    });
  }
  return apiRequest<InvestigationResult>(INVESTIGATION_ENDPOINTS.text, {
    method: "POST",
    body: JSON.stringify({ text }),
    timeoutMs: 20_000,
  });
}

export type DemoSampleKind = "skincare" | "buy2get2";

/**
 * Explicitly labelled Demo Mode datasets supporting the two required
 * demonstration examples (Skincare ad & Buy 2 Get 2 promotional offer).
 * Clearly separates observed ad statements from independently verified facts
 * and never fabricates citations, reviews, or verified historical prices.
 */
export function buildDemoInvestigation(sample: DemoSampleKind): InvestigationResult {
  if (sample === "buy2get2") {
    return {
      id: "demo-buy2get2-001",
      createdAt: new Date().toISOString(),
      inputType: "text",
      isDemo: true,
      isPartial: true,
      pipelineStatus: {
        ocr: "complete",
        mlPersuasion: "complete",
        ragEvidence: "unavailable",
        llmSummary: "partial",
      },
      productName: "Demo Bundle — Everyday Personal Care Set",
      category: "Personal Care & Retail Offer",
      brand: undefined,
      extractedText:
        "MEGA FLASH SALE! BUY 2 GET 2 FREE — Today only! Was ₹1,996, now ₹998 for the bundle. Only a few sets left in stock. Don't miss out on India's bestseller deal!",
      context: "Promotional bundle offer emphasizing quantity savings and time pressure.",
      advertisingIntent: "Encourage multi-unit checkout before the advertised window ends.",
      originalPrice: 1996,
      advertisedPrice: 998,
      advertisedDiscountPct: 50,
      influenceScore: 76,
      voice_message:
        "Let's understand this offer together. Take a moment to review the offer before deciding. Time-limited offers may create pressure to decide quickly. Limited stock messages may create a sense of urgency. You may feel that you are missing an opportunity. Popularity does not necessarily establish product quality. The verified price comparison indicates an inflated reference price. Some claims still need verification. The final decision is yours.",
      locale: "en-IN",
      intervention_required: true,
      audio_url: "/audio/buy2get2-en-IN.mp3",
      localized_audio_urls: {
        "en-IN": "/audio/buy2get2-en-IN.mp3",
        "te-IN": "/audio/buy2get2-te-IN.mp3",
        "hi-IN": "/audio/buy2get2-hi-IN.mp3",
      },
      localized_voice_messages: {
        "en-IN":
          "Let's understand this offer together. Take a moment to review the offer before deciding. Time-limited offers may create pressure to decide quickly. Limited stock messages may create a sense of urgency. You may feel that you are missing an opportunity. Popularity does not necessarily establish product quality. The verified price comparison indicates an inflated reference price. Some claims still need verification. The final decision is yours.",
        "te-IN":
          "ఈ ఆఫర్ గురించి కలిసి తెలుసుకుందాం. నిర్ణయం తీసుకునే ముందు ఈ ఆఫర్‌ను ఒకసారి పరిశీలించండి. పరిమిత సమయం ఉన్న ఆఫర్లు త్వరగా నిర్ణయం తీసుకోవాలనే ఒత్తిడిని కలిగించవచ్చు. తక్కువ స్టాక్ ఉందనే సందేశాలు తొందరపడే భావనను కలిగించవచ్చు. ఒక అవకాశాన్ని కోల్పోతున్నామనే భావన కలగవచ్చు. ప్రజాదరణ మాత్రమే ఉత్పత్తి నాణ్యతకు నిర్ధారణ కాదు. ధృవీకరించిన ధరల పోలికలో సూచించిన అసలు ధర ఎక్కువగా ఉన్నట్లు తేలింది. కొన్ని ప్రకటనలలోని వాదనలను ఇంకా ధృవీకరించాల్సి ఉంది. తుది నిర్ణయం మీదే.",
        "hi-IN":
          "आइए इस ऑफर को मिलकर समझते हैं। निर्णय लेने से पहले इस ऑफर की समीक्षा करें। सीमित समय वाले ऑफर जल्दी निर्णय लेने का दबाव बना सकते हैं। सीमित स्टॉक के संदेश जल्दबाजी की भावना पैदा कर सकते हैं। आपको अवसर छूट जाने का एहसास हो सकता है। लोकप्रियता अपने आप में उत्पाद की गुणवत्ता का प्रमाण नहीं है। सत्यापित मूल्य तुलना बढ़ाकर दिखाई गई संदर्भ कीमत का संकेत देती है। कुछ दावों की अभी पुष्टि बाकी है। अंतिम निर्णय आपका है।",
      },
      observedInfo: [
        "Advertises 'BUY 2 GET 2 FREE' bundle pricing.",
        "Displays 'Was ₹1,996, now ₹998' (50% implied discount).",
        "Uses countdown/urgency wording ('Today only', 'FLASH SALE').",
        "Claims 'India's bestseller deal' without citing a ranking source.",
      ],
      verifiedInfo: [],
      missingEvidence: [
        "At least 7 days of historical listing prices to validate the 'Was ₹1,996' reference price.",
        "Individual unit MRP from the product back label.",
        "Independent sales ranking backing the 'bestseller' claim.",
      ],
      requestedInputs: [
        {
          key: "req-back-mrp",
          label: "Back product image showing individual unit MRP and licence details",
          kind: "back_image",
        },
        {
          key: "req-url",
          label: "Live listing URL for historical price comparison",
          kind: "url",
        },
      ],
      claims: [
        {
          id: "b2g2-claim-1",
          originalClaim: "BUY 2 GET 2 FREE (effective 50% off)",
          status: "needs_verification",
          explanation:
            "Compare per-unit price against individual retail MRP and recent price history before assuming a 50% saving.",
        },
        {
          id: "b2g2-claim-2",
          originalClaim: "India's bestseller deal",
          status: "no_evidence",
          explanation:
            "No independent sales ranking or verifiable source is connected in Demo Mode. Missing evidence does not prove the claim false.",
        },
      ],
      persuasionTechniques: [
        {
          id: "urgency",
          detected: true,
          triggerWords: ["Today only", "FLASH SALE"],
          explanation: "Creates a tight deadline to compress comparison time.",
        },
        {
          id: "scarcity",
          detected: true,
          triggerWords: ["Only a few sets left"],
          explanation: "Signals restricted stock to raise perceived risk of losing the deal.",
        },
        {
          id: "fomo",
          detected: true,
          triggerWords: ["Don't miss out"],
          explanation: "Frames inaction as missing a rare opportunity.",
        },
        {
          id: "social_proof",
          detected: true,
          triggerWords: ["bestseller"],
          explanation: "Suggests broad popularity as a shortcut for quality.",
        },
        {
          id: "emotional_appeal",
          detected: false,
          triggerWords: [],
          explanation: "No explicit emotional identity cue detected in this text sample.",
        },
        {
          id: "fake_discount",
          detected: true,
          triggerWords: ["Was ₹1,996", "BUY 2 GET 2"],
          explanation:
            "Displayed 'was' price requires verified historical pricing data to confirm whether the discount is genuine.",
        },
      ],
      emotionalCues: [
        {
          id: "b2g2-emo-1",
          category: "fomo",
          triggerPhrase: "Today only — Don't miss out",
          explanation: "Combines a short deadline with loss framing to trigger rapid buying.",
        },
        {
          id: "b2g2-emo-2",
          category: "belonging",
          triggerPhrase: "India's bestseller deal",
          explanation: "Signals popularity to encourage joining a large group of buyers.",
        },
      ],
      priceHistory: undefined,
      reviewSummary: undefined,
    };
  }

  return {
    id: "demo-skincare-001",
    createdAt: new Date().toISOString(),
    inputType: "screenshot",
    isDemo: true,
    isPartial: true,
    pipelineStatus: {
      ocr: "complete",
      mlPersuasion: "complete",
      ragEvidence: "unavailable",
      llmSummary: "partial",
    },
    productName: "Demo Serum — Glow Botanical Concentrate",
    category: "Skincare & Cosmetics",
    brand: undefined,
    extractedText:
      "Limited time offer! Dermatologist tested botanical serum — visibly brighter skin in 7 days. Was ₹1,999, now ₹1,499 (25% off). Only a few left! You deserve radiant confidence — don't miss out on this bestseller.",
    context: "Social-feed skincare advertisement pairing a cosmetic timeline claim with urgency cues.",
    advertisingIntent: "Drive immediate trial purchase via speed-of-results claims and scarcity.",
    originalPrice: 1999,
    advertisedPrice: 1499,
    advertisedDiscountPct: 25,
    influenceScore: 72,
    voice_message:
      "Let's understand this offer together. Take a moment to review the offer before deciding. Time-limited offers may create pressure to decide quickly. Limited stock messages may create a sense of urgency. You may feel that you are missing an opportunity. Popularity does not necessarily establish product quality. Emotional messages may influence purchasing decisions. The verified price comparison indicates an inflated reference price. Some claims still need verification. The final decision is yours.",
    locale: "en-IN",
    intervention_required: true,
    audio_url: "/audio/skincare-en-IN.mp3",
    localized_audio_urls: {
      "en-IN": "/audio/skincare-en-IN.mp3",
      "te-IN": "/audio/skincare-te-IN.mp3",
      "hi-IN": "/audio/skincare-hi-IN.mp3",
    },
    localized_voice_messages: {
      "en-IN":
        "Let's understand this offer together. Take a moment to review the offer before deciding. Time-limited offers may create pressure to decide quickly. Limited stock messages may create a sense of urgency. You may feel that you are missing an opportunity. Popularity does not necessarily establish product quality. Emotional messages may influence purchasing decisions. The verified price comparison indicates an inflated reference price. Some claims still need verification. The final decision is yours.",
      "te-IN":
        "ఈ ఆఫర్ గురించి కలిసి తెలుసుకుందాం. నిర్ణయం తీసుకునే ముందు ఈ ఆఫర్‌ను ఒకసారి పరిశీలించండి. పరిమిత సమయం ఉన్న ఆఫర్లు త్వరగా నిర్ణయం తీసుకోవాలనే ఒత్తిడిని కలిగించవచ్చు. తక్కువ స్టాక్ ఉందనే సందేశాలు తొందరపడే భావనను కలిగించవచ్చు. ఒక అవకాశాన్ని కోల్పోతున్నామనే భావన కలగవచ్చు. ప్రజాదరణ మాత్రమే ఉత్పత్తి నాణ్యతకు నిర్ధారణ కాదు. భావోద్వేగ సందేశాలు కొనుగోలు నిర్ణయాలను ప్రభావితం చేయవచ్చు. ధృవీకరించిన ధరల పోలికలో సూచించిన అసలు ధర ఎక్కువగా ఉన్నట్లు తేలింది. కొన్ని ప్రకటనలలోని వాదనలను ఇంకా ధృవీకరించాల్సి ఉంది. తుది నిర్ణయం మీదే.",
      "hi-IN":
        "आइए इस ऑफर को मिलकर समझते हैं। निर्णय लेने से पहले इस ऑफर की समीक्षा करें। सीमित समय वाले ऑफर जल्दी निर्णय लेने का दबाव बना सकते हैं। सीमित स्टॉक के संदेश जल्दबाजी की भावना पैदा कर सकते हैं। आपको अवसर छूट जाने का एहसास हो सकता है। लोकप्रियता अपने आप में उत्पाद की गुणवत्ता का प्रमाण नहीं है। भावनात्मक संदेश खरीदारी के निर्णयों को प्रभावित कर सकते हैं। सत्यापित मूल्य तुलना बढ़ाकर दिखाई गई संदर्भ कीमत का संकेत देती है। कुछ दावों की अभी पुष्टि बाकी है। अंतिम निर्णय आपका है।",
    },
    observedInfo: [
      "States 'Dermatologist tested' and 'visibly brighter skin in 7 days'.",
      "Shows crossed-out price 'Was ₹1,999' with offer price '₹1,499' (25% off).",
      "Contains urgency, scarcity, and confidence-linked persuasion wording.",
    ],
    verifiedInfo: [],
    missingEvidence: [
      "Ingredient list and regulatory licence/manufacturing number from back of pack.",
      "Independent test report or ASCI ruling referencing the 7-day efficacy claim.",
      "At least 7 days of historical listing prices.",
    ],
    requestedInputs: [
      {
        key: "req-front-pack",
        label: "Front product photo (brand & active claim visibility)",
        kind: "front_image",
      },
      {
        key: "req-back-pack",
        label: "Back product photo (ingredients, barcode, licence)",
        kind: "back_image",
      },
    ],
    claims: [
      {
        id: "skin-claim-1",
        originalClaim: "Visibly brighter skin in 7 days",
        status: "needs_verification",
        explanation:
          "Cosmetic efficacy claims over short windows require independent clinical substantiation or relevant ASCI review.",
      },
      {
        id: "skin-claim-2",
        originalClaim: "Dermatologist tested",
        status: "no_evidence",
        explanation:
          "No test report, sample size, or issuing lab is connected in Demo Mode. Missing evidence does not prove the claim false.",
      },
      {
        id: "skin-claim-3",
        originalClaim: "Was ₹1,999, now ₹1,499 (25% off)",
        status: "needs_verification",
        explanation:
          "Verify reference price against at least 7 days of historical listing prices when live data is available.",
      },
    ],
    persuasionTechniques: [
      {
        id: "urgency",
        detected: true,
        triggerWords: ["Limited time"],
        explanation: "Pushes the viewer to act quickly before pausing to check details.",
      },
      {
        id: "scarcity",
        detected: true,
        triggerWords: ["Only a few left"],
        explanation: "Suggests low inventory to discourage waiting or price comparison.",
      },
      {
        id: "fomo",
        detected: true,
        triggerWords: ["don't miss out"],
        explanation: "Appeals to concern about losing an opportunity others may claim.",
      },
      {
        id: "social_proof",
        detected: true,
        triggerWords: ["bestseller"],
        explanation: "Uses unverified popularity wording to build quick trust.",
      },
      {
        id: "emotional_appeal",
        detected: true,
        triggerWords: ["You deserve radiant confidence"],
        explanation: "Ties product ownership to personal worth and self-confidence.",
      },
      {
        id: "fake_discount",
        detected: true,
        triggerWords: ["Was ₹1,999"],
        explanation: "A crossed-out reference price requires real price history to validate.",
      },
    ],
    emotionalCues: [
      {
        id: "skin-emo-1",
        category: "aspiration",
        triggerPhrase: "visibly brighter skin in 7 days",
        explanation: "Promises an idealized quick transformation.",
      },
      {
        id: "skin-emo-2",
        category: "confidence",
        triggerPhrase: "You deserve radiant confidence",
        explanation: "Links self-esteem and deservingness to buying the product.",
      },
      {
        id: "skin-emo-3",
        category: "fomo",
        triggerPhrase: "don't miss out",
        explanation: "Frames delay as losing something valuable.",
      },
    ],
    priceHistory: undefined,
    reviewSummary: undefined,
  };
}
