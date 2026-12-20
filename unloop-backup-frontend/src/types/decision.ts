import type {DecisionOutcome} from '@/src/types/api.types';
import type {PersuasionTechniqueStatus} from '@/src/types/persuasion';

/**
 * Strongly typed view-model interfaces for the Decision Centre page
 * (Regret & Opportunity-Cost Translator).
 */

export interface DecisionSummaryModel {
  hasActiveInvestigation: boolean;
  investigationId: number | null;
  productName: string | null;
  productImageUrl: string | null;
  productUrl: string | null;
  advertisedPrice: string | null;
  originalPrice: string | null;
  offerDetails: string | null;
  claimVerificationStatus: string | null;
  isSample: boolean;
}

export interface DecisionTechniqueItem {
  key: string;
  label: string;
  status: PersuasionTechniqueStatus;
  reason: string | null;
  triggerEvidence: string[];
  mlPrediction: string | null;
  mlProbability: number | null;
  isPendingVerification: boolean;
}

export interface DecisionAwarenessModel {
  hasAnalysisResult: boolean;
  influenceScore: number | null;
  influenceLevel: string | null;
  interventionRequired: boolean;
  evaluationStatus: string | null;
  disclaimer: string | null;
  loadedMlModels: string[];
  detectedTechniques: DecisionTechniqueItem[];
  pendingVerification: DecisionTechniqueItem[];
  allTechniques: DecisionTechniqueItem[];
}

export interface OpportunityCostInputs {
  productPrice: string;
  quantity: string;
  dailySpending: string;
  monthlySavingsGoal: string;
  availableBudget: string;
  alternativeGoal: string;
}

export interface OpportunityCostErrors {
  productPrice?: string;
  quantity?: string;
  dailySpending?: string;
  monthlySavingsGoal?: string;
  availableBudget?: string;
}

export interface OpportunityCostResult {
  errors: OpportunityCostErrors;
  hasErrors: boolean;
  parsedPrice: number | null;
  parsedQuantity: number | null;
  totalPurchaseCost: number | null;
  equivalentDailySpendingDays: number | null;
  percentOfMonthlySavingsGoal: number | null;
  remainingShoppingBudget: number | null;
  alternativeGoal: string | null;
}

export interface RepeatedExposureEvidence {
  status: 'available' | 'unavailable';
  matchCount: number;
  exposureTypes: string[];
  note: string;
}

export interface DecisionHistoryItem {
  id: string;
  decisionId: number | null;
  investigationId: number;
  productName: string | null;
  decision: DecisionOutcome;
  reflection: string | null;
  timestamp: string | null;
}
