import type { InvestigationResult } from "@/types/investigation";

export interface DiaryEntry {
  id: string;
  productName: string;
  category: string;
  loggedAt: string;
  influenceScore?: number;
  techniques: string[];
  notes?: string;
  investigationId?: string;
  thumbnailUrl?: string;
  isDemo?: boolean;
}

export interface SavedReport {
  id: string;
  savedAt: string;
  result: InvestigationResult;
}
