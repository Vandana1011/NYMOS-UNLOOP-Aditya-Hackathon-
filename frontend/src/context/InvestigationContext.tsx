import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { InvestigationResult } from "@/types/investigation";

interface InvestigationContextValue {
  activeInvestigationId: string | null;
  activeResult: InvestigationResult | null;
  setActiveInvestigation: (result: InvestigationResult | null) => void;
  clearInvestigation: () => void;
}

const InvestigationContext = createContext<InvestigationContextValue | null>(null);

/**
 * Preserves the active investigation across sidebar switches so users
 * do not need to re-scan when navigating between Evidence Lookup,
 * Psychological Behaviour, and Emotional Appeal (ADR-017).
 */
export function InvestigationProvider({ children }: { children: ReactNode }) {
  const [activeResult, setActiveResult] = useState<InvestigationResult | null>(null);

  const setActiveInvestigation = useCallback((result: InvestigationResult | null) => {
    setActiveResult(result);
  }, []);

  const clearInvestigation = useCallback(() => {
    setActiveResult(null);
  }, []);

  const value = useMemo<InvestigationContextValue>(
    () => ({
      activeInvestigationId: activeResult?.id ?? null,
      activeResult,
      setActiveInvestigation,
      clearInvestigation,
    }),
    [activeResult, setActiveInvestigation, clearInvestigation]
  );

  return (
    <InvestigationContext.Provider value={value}>{children}</InvestigationContext.Provider>
  );
}

export function useInvestigation(): InvestigationContextValue {
  const ctx = useContext(InvestigationContext);
  if (!ctx) {
    throw new Error("useInvestigation must be used within an InvestigationProvider.");
  }
  return ctx;
}
