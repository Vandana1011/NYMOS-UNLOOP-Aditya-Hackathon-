import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { InvestigationResult } from "@/types/investigation";
import type { DiaryEntry, SavedReport } from "@/types/workspace";

const REPORTS_KEY = "unloop.savedReports";
const DIARY_KEY = "unloop.diaryEntries";

interface UserDataContextValue {
  savedReports: SavedReport[];
  diaryEntries: DiaryEntry[];
  saveReport: (result: InvestigationResult) => SavedReport;
  deleteReport: (id: string) => void;
  addDiaryEntry: (entry: Omit<DiaryEntry, "id" | "loggedAt"> & { loggedAt?: string }) => DiaryEntry;
  logInvestigationToDiary: (result: InvestigationResult) => DiaryEntry;
  deleteDiaryEntry: (id: string) => void;
  clearDiary: () => void;
}

const UserDataContext = createContext<UserDataContextValue | null>(null);

function safeReadArray<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

/**
 * Holds voluntarily saved reports and diary entries.
 * Starts EMPTY ([]) for first-time users — never fabricates activity.
 * Ready to sync with backend APIs once contracts freeze (ADR-017).
 */
export function UserDataProvider({ children }: { children: ReactNode }) {
  const [savedReports, setSavedReports] = useState<SavedReport[]>(() =>
    safeReadArray<SavedReport>(REPORTS_KEY)
  );
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(() =>
    safeReadArray<DiaryEntry>(DIARY_KEY)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(REPORTS_KEY, JSON.stringify(savedReports));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedReports]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DIARY_KEY, JSON.stringify(diaryEntries));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [diaryEntries]);

  const saveReport = useCallback((result: InvestigationResult): SavedReport => {
    const existing = savedReports.find((item) => item.result.id === result.id);
    if (existing) return existing;
    const record: SavedReport = {
      id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
      result,
    };
    setSavedReports((prev) => [record, ...prev]);
    return record;
  }, [savedReports]);

  const deleteReport = useCallback((id: string) => {
    setSavedReports((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addDiaryEntry = useCallback(
    (entry: Omit<DiaryEntry, "id" | "loggedAt"> & { loggedAt?: string }): DiaryEntry => {
      const record: DiaryEntry = {
        ...entry,
        id: `diary-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        loggedAt: entry.loggedAt || new Date().toISOString(),
      };
      setDiaryEntries((prev) => [record, ...prev]);
      return record;
    },
    []
  );

  const logInvestigationToDiary = useCallback(
    (result: InvestigationResult): DiaryEntry => {
      return addDiaryEntry({
        productName: result.productName || "Unnamed advertisement",
        category: result.category || "Uncategorised",
        influenceScore: result.influenceScore,
        techniques: result.persuasionTechniques
          .filter((item) => item.detected)
          .map((item) => item.id),
        investigationId: result.id,
        thumbnailUrl: result.adPreviewUrl,
        isDemo: result.isDemo,
      });
    },
    [addDiaryEntry]
  );

  const deleteDiaryEntry = useCallback((id: string) => {
    setDiaryEntries((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearDiary = useCallback(() => {
    setDiaryEntries([]);
  }, []);

  const value = useMemo<UserDataContextValue>(
    () => ({
      savedReports,
      diaryEntries,
      saveReport,
      deleteReport,
      addDiaryEntry,
      logInvestigationToDiary,
      deleteDiaryEntry,
      clearDiary,
    }),
    [
      savedReports,
      diaryEntries,
      saveReport,
      deleteReport,
      addDiaryEntry,
      logInvestigationToDiary,
      deleteDiaryEntry,
      clearDiary,
    ]
  );

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>;
}

export function useUserData(): UserDataContextValue {
  const ctx = useContext(UserDataContext);
  if (!ctx) {
    throw new Error("useUserData must be used within a UserDataProvider.");
  }
  return ctx;
}
