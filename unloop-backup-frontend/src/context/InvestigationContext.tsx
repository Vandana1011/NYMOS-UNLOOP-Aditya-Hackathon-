import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {useAuth} from '@/src/context/AuthContext';
import {createApiError, isApiClientError} from '@/src/services/apiClient';
import {analyzeInvestigation} from '@/src/services/intelligenceService';
import {
  createInvestigation,
  getInvestigationById,
} from '@/src/services/investigationService';
import type {
  CreateInvestigationRequest,
  IntelligenceAnalyzeRequest,
  IntelligenceAnalyzeResponse,
  InvestigationRecord,
  NormalizedApiError,
  SupportedLanguage,
} from '@/src/types/api.types';
import type {ClaimHerdBatchRecord} from '@/src/types/influenceNetwork';
import {MAX_CLAIM_HERD_BATCH_RECORDS} from '@/src/types/influenceNetwork';
import type {BackendVoiceResponse} from '@/src/types/voice';
import {extractVoiceResponseFromAnalysis} from '@/src/utils/voiceEngine';

/**
 * Shared investigation workflow state preventing duplicate API calls
 * across future workspace views. Strictly mirrors FastAPI responses
 * without fabricating missing scores, claims, or evidence.
 */

export interface InvestigationWorkflowInput {
  investigationInput: CreateInvestigationRequest;
  analyzeInput: Omit<IntelligenceAnalyzeRequest, 'claim_text'> & {
    claim_text?: string;
  };
}

export interface InvestigationWorkflowResult {
  investigation: InvestigationRecord;
  analysis: IntelligenceAnalyzeResponse;
}

export interface InvestigationState {
  activeInvestigationId: number | null;
  activeInvestigation: InvestigationRecord | null;
  analysisResult: IntelligenceAnalyzeResponse | null;
  audioLanguage: SupportedLanguage;
  voiceResponsesByLanguage: Partial<Record<SupportedLanguage, BackendVoiceResponse>>;
  hasOriginalAnalyzePayload: boolean;
  submittedClaimHerdRecords: ClaimHerdBatchRecord[];
  isCreating: boolean;
  isAnalyzing: boolean;
  isLoading: boolean;
  isFetchingVoiceLanguage: boolean;
  isUpdatingClaimHerd: boolean;
  error: NormalizedApiError | null;
  voiceFetchError: NormalizedApiError | null;
  claimHerdError: NormalizedApiError | null;
}

export interface InvestigationContextValue extends InvestigationState {
  runInvestigationAnalysis: (
    input: InvestigationWorkflowInput,
  ) => Promise<InvestigationWorkflowResult>;
  fetchInvestigationById: (
    investigationId: number,
    options?: {force?: boolean},
  ) => Promise<InvestigationRecord | null>;
  setActiveInvestigationRecord: (record: InvestigationRecord | null) => void;
  setAudioLanguage: (language: SupportedLanguage) => void;
  fetchVoiceForLanguage: (
    language: SupportedLanguage,
    options?: {force?: boolean},
  ) => Promise<BackendVoiceResponse | null>;
  runClaimHerdBatchAnalysis: (
    records: ClaimHerdBatchRecord[],
  ) => Promise<IntelligenceAnalyzeResponse | null>;
  clearInvestigation: () => void;
  cancelActiveRequest: () => void;
}

const DEFAULT_INVESTIGATION_STATE: InvestigationState = {
  activeInvestigationId: null,
  activeInvestigation: null,
  analysisResult: null,
  audioLanguage: 'en',
  voiceResponsesByLanguage: {},
  hasOriginalAnalyzePayload: false,
  submittedClaimHerdRecords: [],
  isCreating: false,
  isAnalyzing: false,
  isLoading: false,
  isFetchingVoiceLanguage: false,
  isUpdatingClaimHerd: false,
  error: null,
  voiceFetchError: null,
  claimHerdError: null,
};

export const InvestigationContext = createContext<InvestigationContextValue>({
  ...DEFAULT_INVESTIGATION_STATE,
  runInvestigationAnalysis: async () => {
    throw new Error('InvestigationProvider is missing.');
  },
  fetchInvestigationById: async () => null,
  setActiveInvestigationRecord: () => undefined,
  setAudioLanguage: () => undefined,
  fetchVoiceForLanguage: async () => null,
  runClaimHerdBatchAnalysis: async () => null,
  clearInvestigation: () => undefined,
  cancelActiveRequest: () => undefined,
});

function toNormalizedError(error: unknown): NormalizedApiError {
  if (isApiClientError(error)) {
    return error;
  }
  const message =
    error instanceof Error ? error.message : 'An unexpected investigation error occurred.';
  return createApiError('UNKNOWN_ERROR', message, null);
}

interface InvestigationProviderProps {
  children: ReactNode;
}

export function InvestigationProvider({children}: InvestigationProviderProps) {
  const {isAuthenticated} = useAuth();
  const [state, setState] = useState<InvestigationState>(DEFAULT_INVESTIGATION_STATE);

  const activeControllerRef = useRef<AbortController | null>(null);
  const voiceControllerRef = useRef<AbortController | null>(null);
  const claimHerdControllerRef = useRef<AbortController | null>(null);
  const fetchInFlightIdRef = useRef<number | null>(null);
  const lastAnalyzeInputRef = useRef<IntelligenceAnalyzeRequest | null>(null);
  const voiceCacheRef = useRef<Partial<Record<SupportedLanguage, BackendVoiceResponse>>>({});

  const cancelActiveRequest = useCallback(() => {
    if (activeControllerRef.current) {
      activeControllerRef.current.abort();
      activeControllerRef.current = null;
    }
    if (voiceControllerRef.current) {
      voiceControllerRef.current.abort();
      voiceControllerRef.current = null;
    }
    if (claimHerdControllerRef.current) {
      claimHerdControllerRef.current.abort();
      claimHerdControllerRef.current = null;
    }
    fetchInFlightIdRef.current = null;
    setState((prev) => ({
      ...prev,
      isCreating: false,
      isAnalyzing: false,
      isLoading: false,
      isFetchingVoiceLanguage: false,
      isUpdatingClaimHerd: false,
    }));
  }, []);

  const clearInvestigation = useCallback(() => {
    cancelActiveRequest();
    lastAnalyzeInputRef.current = null;
    voiceCacheRef.current = {};
    setState(DEFAULT_INVESTIGATION_STATE);
  }, [cancelActiveRequest]);

  // Clear cached investigation data automatically when the user logs out or loses auth.
  useEffect(() => {
    if (!isAuthenticated) {
      clearInvestigation();
    }
  }, [clearInvestigation, isAuthenticated]);

  // Cancel any in-flight backend requests on provider unmount.
  useEffect(() => {
    return () => {
      activeControllerRef.current?.abort();
      voiceControllerRef.current?.abort();
      claimHerdControllerRef.current?.abort();
    };
  }, []);

  const setActiveInvestigationRecord = useCallback((record: InvestigationRecord | null) => {
    setState((prev) => {
      const nextId = record?.investigation_id ?? null;
      const changed = nextId !== prev.activeInvestigationId;
      if (changed) {
        voiceControllerRef.current?.abort();
        claimHerdControllerRef.current?.abort();
        lastAnalyzeInputRef.current = null;
        voiceCacheRef.current = {};
      }
      return {
        ...prev,
        activeInvestigationId: nextId,
        activeInvestigation: record,
        ...(changed
          ? {
              analysisResult: null,
              audioLanguage: 'en' as SupportedLanguage,
              voiceResponsesByLanguage: {},
              hasOriginalAnalyzePayload: false,
              submittedClaimHerdRecords: [],
              isFetchingVoiceLanguage: false,
              isUpdatingClaimHerd: false,
              voiceFetchError: null,
              claimHerdError: null,
            }
          : {}),
        error: null,
      };
    });
  }, []);

  const setAudioLanguage = useCallback((language: SupportedLanguage) => {
    setState((prev) => ({
      ...prev,
      audioLanguage: language,
      voiceFetchError: null,
    }));
  }, []);

  /**
   * Fetches a language-specific voice_response using the existing
   * POST /intelligence/analyze endpoint and the original analysis payload.
   * Strictly never calls POST /investigations/ (no duplicate records)
   * and preserves previously cached languages (e.g. English transcript).
   */
  const fetchVoiceForLanguage = useCallback(
    async (
      language: SupportedLanguage,
      options: {force?: boolean} = {},
    ): Promise<BackendVoiceResponse | null> => {
      if (!options.force) {
        const cached = voiceCacheRef.current[language];
        if (cached) {
          setState((prev) => ({...prev, voiceFetchError: null}));
          return cached;
        }
      }

      const basePayload = lastAnalyzeInputRef.current;
      if (!basePayload) {
        setState((prev) => ({
          ...prev,
          isFetchingVoiceLanguage: false,
          voiceFetchError: createApiError(
            'VALIDATION_ERROR',
            'Original analysis payload is not available in this session. Re-run analysis to load another audio language.',
            null,
          ),
        }));
        return null;
      }

      voiceControllerRef.current?.abort();
      const controller = new AbortController();
      voiceControllerRef.current = controller;

      setState((prev) => ({
        ...prev,
        isFetchingVoiceLanguage: true,
        voiceFetchError: null,
      }));

      try {
        const response = await analyzeInvestigation(
          {
            ...basePayload,
            language,
          },
          controller.signal,
        );

        const extracted = extractVoiceResponseFromAnalysis(response, language, {
          strictLanguageMatch: true,
        });

        if (!extracted) {
          throw createApiError(
            'SERVER_ERROR',
            `The backend did not return a native voice message for language "${language}".`,
            null,
          );
        }

        const nextCache: Partial<Record<SupportedLanguage, BackendVoiceResponse>> = {
          ...voiceCacheRef.current,
          [language]: extracted,
        };
        voiceCacheRef.current = nextCache;

        setState((prev) => ({
          ...prev,
          voiceResponsesByLanguage: nextCache,
          isFetchingVoiceLanguage: false,
          voiceFetchError: null,
        }));

        return extracted;
      } catch (error) {
        const normalized = toNormalizedError(error);
        if (normalized.code === 'ABORTED') {
          return null;
        }
        setState((prev) => ({
          ...prev,
          isFetchingVoiceLanguage: false,
          voiceFetchError: normalized,
        }));
        return null;
      } finally {
        if (voiceControllerRef.current === controller) {
          voiceControllerRef.current = null;
        }
      }
    },
    [],
  );

  /**
   * Submits claim_herd_records via the existing POST /intelligence/analyze
   * endpoint while preserving the original analysis payload.
   * Strictly never calls POST /investigations/ (no duplicate records).
   */
  const runClaimHerdBatchAnalysis = useCallback(
    async (records: ClaimHerdBatchRecord[]): Promise<IntelligenceAnalyzeResponse | null> => {
      const basePayload = lastAnalyzeInputRef.current;
      if (!basePayload) {
        const err = createApiError(
          'VALIDATION_ERROR',
          'Original analysis payload is not available in this session. Start or re-run an investigation before comparing a batch.',
          null,
        );
        setState((prev) => ({
          ...prev,
          isUpdatingClaimHerd: false,
          claimHerdError: err,
        }));
        return null;
      }

      if (records.length > MAX_CLAIM_HERD_BATCH_RECORDS) {
        const err = createApiError(
          'VALIDATION_ERROR',
          `claim_herd_records cannot exceed ${MAX_CLAIM_HERD_BATCH_RECORDS} records.`,
          null,
        );
        setState((prev) => ({
          ...prev,
          isUpdatingClaimHerd: false,
          claimHerdError: err,
        }));
        return null;
      }

      claimHerdControllerRef.current?.abort();
      const controller = new AbortController();
      claimHerdControllerRef.current = controller;

      setState((prev) => ({
        ...prev,
        isUpdatingClaimHerd: true,
        claimHerdError: null,
      }));

      try {
        const updatedPayload: IntelligenceAnalyzeRequest = {
          ...basePayload,
          claim_herd_records: records.map((record) => ({...record})),
        };

        const response = await analyzeInvestigation(updatedPayload, controller.signal);
        lastAnalyzeInputRef.current = updatedPayload;

        setState((prev) => ({
          ...prev,
          analysisResult: response,
          submittedClaimHerdRecords: records,
          isUpdatingClaimHerd: false,
          claimHerdError: null,
        }));

        return response;
      } catch (error) {
        const normalized = toNormalizedError(error);
        if (normalized.code === 'ABORTED') {
          return null;
        }
        setState((prev) => ({
          ...prev,
          isUpdatingClaimHerd: false,
          claimHerdError: normalized,
        }));
        return null;
      } finally {
        if (claimHerdControllerRef.current === controller) {
          claimHerdControllerRef.current = null;
        }
      }
    },
    [],
  );

  /**
   * Fetches an investigation by ID via GET /investigations/{investigation_id},
   * reusing the cached record unless `force: true` is specified.
   */
  const fetchInvestigationById = useCallback(
    async (
      investigationId: number,
      options: {force?: boolean} = {},
    ): Promise<InvestigationRecord | null> => {
      if (
        !options.force &&
        state.activeInvestigation &&
        state.activeInvestigation.investigation_id === investigationId
      ) {
        return state.activeInvestigation;
      }

      if (!options.force && fetchInFlightIdRef.current === investigationId) {
        return state.activeInvestigation;
      }

      activeControllerRef.current?.abort();
      const controller = new AbortController();
      activeControllerRef.current = controller;
      fetchInFlightIdRef.current = investigationId;

      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
      }));

      try {
        const record = await getInvestigationById(investigationId, controller.signal);
        setState((prev) => ({
          ...prev,
          activeInvestigationId: record.investigation_id,
          activeInvestigation: record,
          isLoading: false,
          error: null,
        }));
        return record;
      } catch (error) {
        const normalized = toNormalizedError(error);
        if (normalized.code === 'ABORTED') {
          return null;
        }
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: normalized,
        }));
        throw normalized;
      } finally {
        if (activeControllerRef.current === controller) {
          activeControllerRef.current = null;
        }
        if (fetchInFlightIdRef.current === investigationId) {
          fetchInFlightIdRef.current = null;
        }
      }
    },
    [state.activeInvestigation],
  );

  /**
   * Confirmed two-step workflow:
   * 1. POST /investigations/ -> stores returned investigation_id & record
   * 2. POST /intelligence/analyze -> stores returned analysis sections verbatim
   */
  const runInvestigationAnalysis = useCallback(
    async (input: InvestigationWorkflowInput): Promise<InvestigationWorkflowResult> => {
      activeControllerRef.current?.abort();
      const controller = new AbortController();
      activeControllerRef.current = controller;

      setState((prev) => ({
        ...prev,
        isCreating: true,
        isAnalyzing: false,
        isLoading: true,
        error: null,
        analysisResult: null,
      }));

      try {
        const investigation = await createInvestigation(
          input.investigationInput,
          controller.signal,
        );

        if (
          !investigation ||
          !Number.isInteger(investigation.investigation_id) ||
          investigation.investigation_id <= 0
        ) {
          throw createApiError(
            'SERVER_ERROR',
            'The backend did not return a valid investigation_id.',
            null,
          );
        }

        setState((prev) => ({
          ...prev,
          activeInvestigationId: investigation.investigation_id,
          activeInvestigation: investigation,
          isCreating: false,
          isAnalyzing: true,
        }));

        const resolvedClaimText =
          input.analyzeInput.claim_text?.trim() ||
          input.investigationInput.claim_text?.trim() ||
          '';

        const fullAnalyzePayload: IntelligenceAnalyzeRequest = {
          ...input.analyzeInput,
          claim_text: resolvedClaimText,
        };
        lastAnalyzeInputRef.current = fullAnalyzePayload;
        voiceControllerRef.current?.abort();

        const analysis = await analyzeInvestigation(fullAnalyzePayload, controller.signal);
        const requestedLang: SupportedLanguage = fullAnalyzePayload.language ?? 'en';
        const initialVoice = extractVoiceResponseFromAnalysis(analysis, requestedLang);
        const initialCache: Partial<Record<SupportedLanguage, BackendVoiceResponse>> = initialVoice
          ? {[initialVoice.language]: initialVoice}
          : {};
        voiceCacheRef.current = initialCache;

        setState((prev) => ({
          ...prev,
          activeInvestigationId: investigation.investigation_id,
          activeInvestigation: investigation,
          analysisResult: analysis,
          voiceResponsesByLanguage: initialCache,
          hasOriginalAnalyzePayload: true,
          submittedClaimHerdRecords: Array.isArray(fullAnalyzePayload.claim_herd_records)
            ? (fullAnalyzePayload.claim_herd_records as ClaimHerdBatchRecord[])
            : [],
          isCreating: false,
          isAnalyzing: false,
          isLoading: false,
          isFetchingVoiceLanguage: false,
          isUpdatingClaimHerd: false,
          error: null,
          voiceFetchError: null,
          claimHerdError: null,
        }));

        return {investigation, analysis};
      } catch (error) {
        const normalized = toNormalizedError(error);
        if (normalized.code !== 'ABORTED') {
          setState((prev) => ({
            ...prev,
            isCreating: false,
            isAnalyzing: false,
            isLoading: false,
            error: normalized,
          }));
        }
        throw normalized;
      } finally {
        if (activeControllerRef.current === controller) {
          activeControllerRef.current = null;
        }
      }
    },
    [],
  );

  const value = useMemo<InvestigationContextValue>(
    () => ({
      ...state,
      runInvestigationAnalysis,
      fetchInvestigationById,
      setActiveInvestigationRecord,
      setAudioLanguage,
      fetchVoiceForLanguage,
      runClaimHerdBatchAnalysis,
      clearInvestigation,
      cancelActiveRequest,
    }),
    [
      cancelActiveRequest,
      clearInvestigation,
      fetchInvestigationById,
      fetchVoiceForLanguage,
      runClaimHerdBatchAnalysis,
      runInvestigationAnalysis,
      setActiveInvestigationRecord,
      setAudioLanguage,
      state,
    ],
  );

  return (
    <InvestigationContext.Provider value={value}>{children}</InvestigationContext.Provider>
  );
}

/**
 * Accesses the shared UNLOOP investigation workflow context.
 */
export function useInvestigation(): InvestigationContextValue {
  return useContext(InvestigationContext);
}
