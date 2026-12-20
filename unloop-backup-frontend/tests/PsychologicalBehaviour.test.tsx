import {fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {TriggerHighlightedText} from '@/src/components/persuasion/TriggerHighlightedText';
import {AuthProvider} from '@/src/context/AuthContext';
import {InvestigationContext, type InvestigationContextValue} from '@/src/context/InvestigationContext';
import {LanguageProvider} from '@/src/context/LanguageContext';
import {PreviewModeProvider} from '@/src/context/PreviewModeContext';
import {PsychologicalBehaviourPage} from '@/src/pages/PsychologicalBehaviourPage';
import type {IntelligenceAnalyzeResponse, InvestigationRecord} from '@/src/types/api.types';
import {mapBackendToPersuasionViewModel} from '@/src/utils/persuasionViewModel';

afterEach(() => {
  vi.restoreAllMocks();
});

function renderPage(
  contextOverrides: Partial<InvestigationContextValue> = {},
  {isPreviewMode = false} = {},
) {
  const baseValue: InvestigationContextValue = {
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
    ...contextOverrides,
  };

  return render(
    <LanguageProvider initialLocale="en">
      <AuthProvider initialState={{isAuthenticated: true, userDisplayName: 'Kavya'}}>
        <PreviewModeProvider isPreviewMode={isPreviewMode}>
          <InvestigationContext.Provider value={baseValue}>
            <MemoryRouter initialEntries={['/app/psychological-behaviour']}>
              <PsychologicalBehaviourPage />
            </MemoryRouter>
          </InvestigationContext.Provider>
        </PreviewModeProvider>
      </AuthProvider>
    </LanguageProvider>,
  );
}

describe('persuasionViewModel mapper', () => {
  it('accurately labels ML+rules vs rule-based vs evidence-based techniques and keeps Fake Discount pending without price history', () => {
    const record: InvestigationRecord = {
      investigation_id: 18,
      product_name: 'Calm Balm',
      claim_text: 'Hurry! Limited stock.',
    };
    const analysis: IntelligenceAnalyzeResponse = {
      status: 'ok',
      persuasion_analysis: {
        influence_score: 64,
        influence_level: 'Moderate',
        intervention_required: false,
        techniques: {
          urgency: {
            status: 'detected',
            triggers: [{text: 'Hurry!', start: 0, end: 6}],
            score_contribution: 28,
          },
          scarcity: {
            status: 'detected',
            triggers: [{text: 'Limited stock', start: 7, end: 20}],
          },
          fomo: {status: 'not_detected'},
        },
      },
      claim_analysis: {},
      voice_response: {},
      claim_herd_analysis: {},
    };

    const vm = mapBackendToPersuasionViewModel(record, analysis, 'en');
    expect(vm.influenceScore).toBe(64);
    expect(vm.influenceLevel).toBe('Moderate');
    expect(vm.interventionRequired).toBe(false);

    expect(vm.techniques.find((t) => t.key === 'urgency')?.documentedMethod).toMatch(
      /TF-IDF and Logistic Regression/i,
    );
    expect(vm.techniques.find((t) => t.key === 'scarcity')?.documentedMethod).toMatch(
      /TF-IDF and Logistic Regression/i,
    );
    expect(vm.techniques.find((t) => t.key === 'fomo')?.documentedMethod).toBe(
      'Rule-based analysis.',
    );
    expect(vm.techniques.find((t) => t.key === 'social_proof')?.documentedMethod).toBe(
      'Rule-based analysis.',
    );
    expect(vm.techniques.find((t) => t.key === 'emotional_appeal')?.documentedMethod).toBe(
      'Rule-based analysis.',
    );
    expect(vm.techniques.find((t) => t.key === 'fake_discount')).toMatchObject({
      status: 'needs_verification',
      documentedMethod: 'Evidence-based verification logic.',
    });
    expect(vm.priceAnchor.verificationStatus).toBe('pending_adapter');
  });
});

describe('TriggerHighlightedText overlap safety', () => {
  it('renders overlapping backend spans safely without duplicating text or injecting HTML', () => {
    const onSelect = vi.fn();
    const text = 'Hurry now <script>x</script> limited offer';
    const {container} = render(
      <LanguageProvider initialLocale="en">
        <TriggerHighlightedText
          advertisementText={text}
          triggers={[
            {id: '1', techniqueKey: 'urgency', techniqueLabel: 'Urgency', text: 'Hurry now', start: 0, end: 9},
            {id: '2', techniqueKey: 'fomo', techniqueLabel: 'FOMO', text: 'Hurry', start: 0, end: 5},
          ]}
          onSelectTechnique={onSelect}
        />
      </LanguageProvider>,
    );

    // Original text characters are preserved cleanly with zero injected script tag
    expect(container.querySelector('script')).toBeNull();
    expect(container.textContent).toContain('Hurry now <script>x</script> limited offer');

    fireEvent.click(screen.getByRole('button', {name: /Hurry — FOMO, Urgency/i}));
    expect(onSelect).toHaveBeenCalledWith('fomo');
  });
});

describe('PsychologicalBehaviourPage UI', () => {
  it('shows empty state with Start Investigation CTA when no investigation is active and makes zero API calls', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderPage();

    expect(screen.getByRole('heading', {name: 'Psychological Behaviour'})).toBeInTheDocument();
    expect(screen.getByText('No active investigation yet')).toBeInTheDocument();
    expect(screen.getByRole('link', {name: /Start Investigation/i})).toHaveAttribute(
      'href',
      '/app/investigation',
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('triggers Pause & Reflect strictly from intervention_required, expands technique & transparency panels, and never reruns analysis', () => {
    const runSpy = vi.fn();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    renderPage({
      activeInvestigationId: 55,
      activeInvestigation: {
        investigation_id: 55,
        product_name: 'Flash Serum',
        claim_text: 'Hurry, only 2 left!',
      },
      analysisResult: {
        status: 'ok',
        persuasion_analysis: {
          influence_score: 81,
          influence_level: 'High',
          intervention_required: true,
          techniques: {
            urgency: {
              status: 'detected',
              explanation: 'Encourages immediate action.',
              triggers: [{text: 'Hurry', start: 0, end: 5}],
              score_contribution: 32,
            },
          },
        },
        claim_analysis: {},
        voice_response: {en: 'Pause and check the evidence before deciding.'},
        claim_herd_analysis: {},
      },
      runInvestigationAnalysis: runSpy,
    });

    // Modal opens from backend intervention_required === true
    expect(screen.getByRole('dialog', {name: /Pause and Reflect/i})).toBeInTheDocument();
    expect(screen.getByText('Pause and check the evidence before deciding.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', {name: /^Pause$/i}));

    // Score disclaimer displayed
    expect(
      screen.getByText(/not a fraud probability, product quality rating/i),
    ).toBeInTheDocument();

    // Clicking highlighted trigger expands Urgency card
    fireEvent.click(screen.getByRole('button', {name: /Hurry — Urgency/i}));
    expect(screen.getByText('Encourages immediate action.')).toBeInTheDocument();
    expect(screen.getByText('32')).toBeInTheDocument();

    // Expand ML Transparency panel and confirm no fabricated accuracy/F1 values
    fireEvent.click(screen.getByRole('button', {name: /How UNLOOP detects persuasion/i}));
    expect(
      screen.getByText(/not independently trained ML models/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Confirmed evaluation metrics .* are not attached/i),
    ).toBeInTheDocument();

    // Next actions reuse active workspace routes
    expect(screen.getByRole('link', {name: /Explore Supporting Evidence/i})).toHaveAttribute(
      'href',
      '/app/evidence-lookup',
    );
    expect(screen.getByRole('link', {name: /Listen to Voice Companion/i})).toHaveAttribute(
      'href',
      '/app/emotional-appeal',
    );
    expect(screen.getByRole('link', {name: /Evaluate My Decision/i})).toHaveAttribute(
      'href',
      '/app/decision-centre',
    );

    expect(runSpy).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('loads fictional persuasion sample strictly inside dev preview mode with clear disclaimer', async () => {
    renderPage({}, {isPreviewMode: true});

    fireEvent.click(screen.getByRole('button', {name: /Preview Fictional Persuasion Sample/i}));
    expect(
      await screen.findByText(/Fictional Sample Analysis — Preview Only/i),
    ).toBeInTheDocument();
    expect(screen.getByText('72')).toBeInTheDocument();
  });
});
