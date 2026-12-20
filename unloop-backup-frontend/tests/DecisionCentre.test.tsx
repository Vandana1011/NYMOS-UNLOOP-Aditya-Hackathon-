import {fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {AuthProvider} from '@/src/context/AuthContext';
import {
  InvestigationContext,
  type InvestigationContextValue,
} from '@/src/context/InvestigationContext';
import {LanguageProvider} from '@/src/context/LanguageContext';
import {PreviewModeProvider} from '@/src/context/PreviewModeContext';
import {DecisionCentrePage} from '@/src/pages/DecisionCentrePage';
import * as apiClient from '@/src/services/apiClient';
import * as decisionService from '@/src/services/decisionService';
import * as diaryService from '@/src/services/diaryService';
import * as investigationService from '@/src/services/investigationService';
import type {IntelligenceAnalyzeResponse, InvestigationRecord} from '@/src/types/api.types';

function makeContextValue(overrides: Partial<InvestigationContextValue> = {}): InvestigationContextValue {
  return {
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
    runInvestigationAnalysis: vi.fn(),
    fetchInvestigationById: vi.fn(),
    setActiveInvestigationRecord: vi.fn(),
    setAudioLanguage: vi.fn(),
    fetchVoiceForLanguage: vi.fn(),
    runClaimHerdBatchAnalysis: vi.fn(),
    clearInvestigation: vi.fn(),
    cancelActiveRequest: vi.fn(),
    ...overrides,
  };
}

function renderDecisionCentre(options: {
  ctx?: Partial<InvestigationContextValue>;
  isPreviewMode?: boolean;
  isAuthenticated?: boolean;
} = {}) {
  const ctxValue = makeContextValue(options.ctx);
  return render(
    <LanguageProvider initialLocale="en">
      <AuthProvider
        initialState={{
          isAuthenticated: options.isAuthenticated ?? true,
          accessToken: 'tok-test',
          userDisplayName: 'Kavya',
        }}
      >
        <InvestigationContext.Provider value={ctxValue}>
          <PreviewModeProvider isPreviewMode={options.isPreviewMode ?? false}>
            <MemoryRouter initialEntries={['/app/decision-centre']}>
              <DecisionCentrePage />
            </MemoryRouter>
          </PreviewModeProvider>
        </InvestigationContext.Provider>
      </AuthProvider>
    </LanguageProvider>,
  );
}

const SAMPLE_INVESTIGATION: InvestigationRecord = {
  investigation_id: 42,
  product_name: 'Radiant Glow Serum',
  product_url: 'https://shop.example/radiant-glow',
  claim_text: 'Only 2 left! 50% off today only!',
  advertised_price: '₹2,499',
  original_price: '₹4,999',
  offer_details: 'Flash discount',
  status: 'needs_verification',
};

const SAMPLE_ANALYSIS: IntelligenceAnalyzeResponse = {
  status: 'ok',
  claim_analysis: {
    overall_status: 'needs_verification',
  },
  persuasion_analysis: {
    influence_score: 78,
    influence_level: 'High',
    intervention_required: true,
    evaluation_status: 'preliminary',
    disclaimer: 'Score reflects persuasive cues only — not fraud probability.',
    loaded_ml_models: ['urgency_lr'],
    detected_techniques: ['urgency'],
    pending_verification: ['fake_discount'],
    techniques: {
      urgency: {
        status: 'detected',
        reason: 'Time-limited wording pushes immediate action.',
        trigger_evidence: ['today only'],
        ml_prediction: 'detected',
        ml_probability: 0.91,
      },
      fake_discount: {
        status: 'needs_verification',
        reason: 'Historical price records unavailable.',
        trigger_evidence: ['50% off'],
      },
    },
  },
  voice_response: {
    language: 'en',
    locale: 'en-IN',
    influence_score: 78,
    intervention_required: true,
    voice_message: 'Pause before purchasing. Urgency cues were detected.',
  },
  claim_herd_analysis: {},
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('DecisionCentrePage', () => {
  it('renders honest empty state with Go to Investigation CTA when no investigation is active', () => {
    vi.spyOn(apiClient, 'isApiConfigured').mockReturnValue(false);
    renderDecisionCentre();

    expect(screen.getByRole('heading', {name: 'Decision Centre'})).toBeInTheDocument();
    expect(screen.getByText('Pause. Reflect. Make an informed choice.')).toBeInTheDocument();
    expect(screen.getByText('No active investigation yet')).toBeInTheDocument();
    expect(screen.getByRole('link', {name: /Go to Investigation/i})).toHaveAttribute(
      'href',
      '/app/investigation',
    );
    expect(screen.getByText('We investigate. We inform. You decide.')).toBeInTheDocument();
  });

  it('loads fictional preview sample, runs local calculator, and disables POST /decisions/ persistence', async () => {
    const createDecisionSpy = vi.spyOn(decisionService, 'createDecision');
    renderDecisionCentre({isPreviewMode: true, isAuthenticated: false});

    fireEvent.click(screen.getByRole('button', {name: /Preview Fictional Sample/i}));
    expect(await screen.findByText(/Fictional Sample — Preview Only/i)).toBeInTheDocument();

    // Prefilled advertised price should drive deterministic total immediately
    expect(screen.getByLabelText(/Product price/i)).toHaveValue('2499');
    fireEvent.change(screen.getByLabelText(/Quantity/i), {target: {value: '2'}});
    expect(screen.getByText('₹4,998')).toBeInTheDocument();

    // Save button remains disabled in preview mode and never calls backend
    fireEvent.click(screen.getByRole('radio', {name: /I will decide later/i}));
    expect(screen.getByRole('button', {name: /Save Decision/i})).toBeDisabled();
    expect(createDecisionSpy).not.toHaveBeenCalled();
  });

  it('renders backend score verbatim, separates detected vs pending verification, and Continue Anyway never records a purchase', async () => {
    vi.spyOn(apiClient, 'isApiConfigured').mockReturnValue(true);
    vi.spyOn(decisionService, 'listDecisions').mockResolvedValue([
      {
        decision_id: 901,
        user_id: 7,
        investigation_id: 42,
        decision: 'POSTPONED',
        reflection: 'Checking alternatives first',
        decided_at: '2026-12-18T12:00:00Z',
      },
    ]);
    vi.spyOn(investigationService, 'listInvestigations').mockResolvedValue([SAMPLE_INVESTIGATION]);
    vi.spyOn(diaryService, 'listDiaryEntries').mockResolvedValue([]);
    const createDecisionSpy = vi.spyOn(decisionService, 'createDecision');

    renderDecisionCentre({
      ctx: {
        activeInvestigationId: 42,
        activeInvestigation: SAMPLE_INVESTIGATION,
        analysisResult: SAMPLE_ANALYSIS,
      },
    });

    // Backend score & ML metadata shown verbatim
    expect(screen.getByText('78')).toBeInTheDocument();
    expect(screen.getAllByText(/Urgency/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/“today only”/i)).toBeInTheDocument();
    expect(screen.getByText(/ML: detected \(91%\)/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Fake Discount/i).length).toBeGreaterThanOrEqual(1);
    expect(
      await screen.findByText(/Repeated product exposure data unavailable/i),
    ).toBeInTheDocument();

    // Auto-opened Pause modal driven strictly by intervention_required === true
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', {name: /Continue Anyway/i}));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(createDecisionSpy).not.toHaveBeenCalled();

    // Decision History resolves product name via GET /investigations/
    expect(await screen.findByText('Checking alternatives first')).toBeInTheDocument();
    expect(screen.getAllByText('Radiant Glow Serum').length).toBeGreaterThanOrEqual(2);
  });

  it('requires explicit confirmation before POST /decisions/ and prevents duplicate submissions', async () => {
    vi.spyOn(apiClient, 'isApiConfigured').mockReturnValue(true);
    vi.spyOn(decisionService, 'listDecisions').mockResolvedValue([]);
    vi.spyOn(investigationService, 'listInvestigations').mockResolvedValue([SAMPLE_INVESTIGATION]);
    vi.spyOn(diaryService, 'listDiaryEntries').mockResolvedValue([]);

    let resolvePost!: (val: {
      decision_id: number;
      user_id: number;
      investigation_id: number;
      decision: 'NOT_PURCHASED';
      reflection: string;
      decided_at: string;
    }) => void;

    const createDecisionSpy = vi.spyOn(decisionService, 'createDecision').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvePost = resolve;
        }),
    );

    renderDecisionCentre({
      ctx: {
        activeInvestigationId: 42,
        activeInvestigation: SAMPLE_INVESTIGATION,
        analysisResult: {
          ...SAMPLE_ANALYSIS,
          persuasion_analysis: {
            ...SAMPLE_ANALYSIS.persuasion_analysis,
            intervention_required: false,
          },
          voice_response: {
            ...SAMPLE_ANALYSIS.voice_response,
            intervention_required: false,
          },
        },
      },
    });

    fireEvent.click(screen.getByRole('radio', {name: /I decided not to purchase/i}));
    fireEvent.change(screen.getByLabelText(/Reflection note/i), {
      target: {value: 'Price comparison showed a cheaper option.'},
    });
    fireEvent.click(screen.getByRole('button', {name: /Save Decision/i}));

    // Must not call POST before explicit confirmation
    expect(createDecisionSpy).not.toHaveBeenCalled();

    const confirmBtn = screen.getByRole('button', {name: /Confirm and Save/i});
    fireEvent.click(confirmBtn);
    expect(createDecisionSpy).toHaveBeenCalledTimes(1);
    expect(createDecisionSpy).toHaveBeenCalledWith({
      investigation_id: 42,
      decision: 'NOT_PURCHASED',
      reflection: 'Price comparison showed a cheaper option.',
    });
    expect(confirmBtn).toBeDisabled();

    resolvePost({
      decision_id: 999,
      user_id: 7,
      investigation_id: 42,
      decision: 'NOT_PURCHASED',
      reflection: 'Price comparison showed a cheaper option.',
      decided_at: '2026-12-19T12:00:00Z',
    });

    expect(
      await screen.findByText(/Decision confirmed and saved to your account/i),
    ).toBeInTheDocument();
  });
});
