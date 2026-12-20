import type { EvidenceStatus } from "@/types/investigation";
import type { DiaryEntry } from "@/types/workspace";

export type TrustedAuthority = "FSSAI" | "CDSCO" | "ASCI";

export interface DemoClaimRecord {
  id: string;
  product: string;
  category: "Health" | "Skincare" | "Promotional Offer" | "Nutrition";
  claim: string;
  status: EvidenceStatus;
  explanation: string;
  authority?: TrustedAuthority;
  /** Always links to the real official portal — never a fabricated ruling URL. */
  sourceTitle?: string;
  sourceUrl?: string;
  sourceNote?: string;
  searchKeywords: string[];
}

export const OFFICIAL_PORTALS: Record<
  TrustedAuthority,
  { name: string; fullName: string; url: string; focus: string }
> = {
  FSSAI: {
    name: "FSSAI",
    fullName: "Food Safety and Standards Authority of India",
    url: "https://fssai.gov.in/",
    focus: "Food & nutrition claims, labelling rules, and licence lookup",
  },
  CDSCO: {
    name: "CDSCO",
    fullName: "Central Drugs Standard Control Organisation",
    url: "https://cdsco.gov.in/",
    focus: "Drug, cosmetic, and medical-claim regulatory oversight",
  },
  ASCI: {
    name: "ASCI",
    fullName: "Advertising Standards Council of India",
    url: "https://www.ascionline.in/",
    focus: "Self-regulatory review of misleading ad claims & rulings",
  },
};

/**
 * Illustrative R3 demo claim database.
 * Demonstrates trusted source lookup (FSSAI / CDSCO / ASCI) AND explicit
 * "no evidence found" handling without fabricating specific product rulings.
 */
export const R3_DEMO_CLAIMS: DemoClaimRecord[] = [
  {
    id: "r3-c1",
    product: "Glow Botanical Serum",
    category: "Skincare",
    claim: "Visibly brighter skin in 7 days",
    status: "needs_verification",
    explanation:
      "Short-window cosmetic efficacy claims require independent clinical substantiation. Check cosmetic advertising substantiation guidelines before relying on the claim.",
    authority: "ASCI",
    sourceTitle: "ASCI — Official Portal (Substantiation Guidelines & Rulings)",
    sourceUrl: "https://www.ascionline.in/",
    sourceNote: "Demo reference link — live backend RAG will fetch specific rulings.",
    searchKeywords: ["skin", "bright", "7 days", "serum", "glow", "skincare", "cosmetic"],
  },
  {
    id: "r3-c2",
    product: "Glow Botanical Serum",
    category: "Skincare",
    claim: "Clinically cures dark spots permanently",
    status: "likely_misleading",
    explanation:
      "Terms like 'cures' and 'permanently' imply drug-level efficacy beyond typical cosmetic classification. Verify regulatory approval status.",
    authority: "CDSCO",
    sourceTitle: "CDSCO — Official Portal (Cosmetics & Drugs Oversight)",
    sourceUrl: "https://cdsco.gov.in/",
    sourceNote: "Demo reference link — not a product-specific enforcement notice.",
    searchKeywords: ["cure", "permanent", "dark spots", "clinical", "drug", "skincare"],
  },
  {
    id: "r3-c3",
    product: "NutriFizz Immunity Shot",
    category: "Health",
    claim: "100% immunity boost — prevents seasonal flu",
    status: "likely_misleading",
    explanation:
      "Disease-prevention claims on food or supplement ads are strictly regulated. Always check authorised nutrition claim guidelines and label licence numbers.",
    authority: "FSSAI",
    sourceTitle: "FSSAI — Official Portal (Food Claims & Labelling)",
    sourceUrl: "https://fssai.gov.in/",
    sourceNote: "Demo reference link — check product back label for licence number.",
    searchKeywords: ["immunity", "flu", "health", "juice", "boost", "prevent", "nutrition", "food"],
  },
  {
    id: "r3-c4",
    product: "NutriFizz Immunity Shot",
    category: "Nutrition",
    claim: "Zero added sugar",
    status: "supported",
    explanation:
      "Nutrition-content claims such as 'zero added sugar' can be cross-checked against regulated labelling definitions and the back-of-pack nutrition table.",
    authority: "FSSAI",
    sourceTitle: "FSSAI — Official Portal (Labelling & Display Standards)",
    sourceUrl: "https://fssai.gov.in/",
    sourceNote: "Illustrative example showing how a label-verified claim links to a source.",
    searchKeywords: ["sugar", "zero sugar", "nutrition", "label", "food", "drink"],
  },
  {
    id: "r3-c5",
    product: "Everyday Care Buy 2 Get 2 Set",
    category: "Promotional Offer",
    claim: "BUY 2 GET 2 FREE — India's #1 bestseller",
    status: "no_evidence",
    explanation:
      "No independent sales ranking or verified 7-day price history is connected in Demo Mode. Missing evidence does not automatically prove the claim false.",
    searchKeywords: ["buy 2", "get 2", "free", "discount", "bestseller", "offer", "sale"],
  },
  {
    id: "r3-c6",
    product: "HerbalRoot Hair Oil",
    category: "Health",
    claim: "Regrows full hair in 14 days — secret ancient formula",
    status: "no_evidence",
    explanation:
      "No verifiable peer-reviewed trial or regulatory ruling was matched for this formula in Demo Mode. Do not treat 'no evidence found' as automatic proof of falsehood.",
    searchKeywords: ["hair", "regrow", "oil", "herbal", "14 days", "formula", "ancient"],
  },
];

function daysAgoIso(daysAgo: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

/**
 * Sample 7-day voluntary Influence Diary log showing repeated exposure
 * to the same products and several scores above the 70 threshold.
 */
export function buildR3SampleDiary(): DiaryEntry[] {
  return [
    {
      id: "r3-d1",
      productName: "Glow Botanical Serum",
      category: "Skincare",
      loggedAt: daysAgoIso(0, 10),
      influenceScore: 78,
      techniques: ["urgency", "scarcity", "fomo", "emotional_appeal"],
      notes: "Saw this reel again with a '2 hours left' sticker.",
      isDemo: true,
    },
    {
      id: "r3-d2",
      productName: "Everyday Care Buy 2 Get 2 Set",
      category: "Promotional Offer",
      loggedAt: daysAgoIso(1, 19),
      influenceScore: 76,
      techniques: ["urgency", "fake_discount", "social_proof"],
      notes: "Flash sale banner showing crossed-out ₹1,996 price.",
      isDemo: true,
    },
    {
      id: "r3-d3",
      productName: "Glow Botanical Serum",
      category: "Skincare",
      loggedAt: daysAgoIso(2, 14),
      influenceScore: 72,
      techniques: ["social_proof", "emotional_appeal", "fomo"],
      notes: "Repeat appearance on feed — 'bestseller' badge added.",
      isDemo: true,
    },
    {
      id: "r3-d4",
      productName: "NutriFizz Immunity Shot",
      category: "Health",
      loggedAt: daysAgoIso(3, 9),
      influenceScore: 54,
      techniques: ["social_proof"],
      notes: "Morning feed ad promoting 'zero added sugar'.",
      isDemo: true,
    },
    {
      id: "r3-d5",
      productName: "Everyday Care Buy 2 Get 2 Set",
      category: "Promotional Offer",
      loggedAt: daysAgoIso(5, 21),
      influenceScore: 74,
      techniques: ["urgency", "scarcity", "fake_discount"],
      notes: "First time logging this bundle offer.",
      isDemo: true,
    },
    {
      id: "r3-d6",
      productName: "Glow Botanical Serum",
      category: "Skincare",
      loggedAt: daysAgoIso(6, 17),
      influenceScore: 68,
      techniques: ["emotional_appeal", "fomo"],
      notes: "First encounter with the 7-day brightening claim.",
      isDemo: true,
    },
  ];
}
