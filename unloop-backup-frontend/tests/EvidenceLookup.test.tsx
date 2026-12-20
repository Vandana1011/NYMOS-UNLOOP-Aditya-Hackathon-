import {fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {EvidenceSourceViewer} from '@/src/components/evidence/EvidenceSourceViewer';
import {AuthProvider} from '@/src/context/AuthContext';
import {InvestigationContext, type InvestigationContextValue} from '@/src/context/InvestigationContext';
import {LanguageProvider} from '@/src/context/LanguageContext';
import {PreviewModeProvider} from '@/src/context/PreviewModeContext';
import {EvidenceLookupPage} from '@/src/pages/EvidenceLookupPage';
import type {IntelligenceAnalyzeResponse, InvestigationRecord} from '@/src/types/api.types';
import {humanizeReasonCode, mapBackendToEvidenceViewModel} from '@/src/utils/evidenceViewModel';

afterEach(() => {
  vi.restoreAllMocks();
});

function renderEvidenceLookup(
  contextOverrides: Partial<InvestigationContextValue> = {},
  {isPreviewMode = false, locale = 'en' as const} = {},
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
    <LanguageProvider initialLocale={locale}>
      <AuthProvider initialState={{isAuthenticated: true, userDisplayName: 'Kavya'}}>
        <PreviewModeProvider isPreviewMode={isPreviewMode}>
          <InvestigationContext.Provider value={baseValue}>
            <MemoryRouter initialEntries={['/app/evidence-lookup']}>
              <EvidenceLookupPage />
            </MemoryRouter>
          </InvestigationContext.Provider>
        </PreviewModeProvider>
      </AuthProvider>
    </LanguageProvider>,
  );
}

describe('evidenceViewModel mapper', () => {
  it('humanizes backend reason codes cleanly', () => {
    expect(humanizeReasonCode('INSUFFICIENT_EVIDENCE')).toMatch(/insufficient/i);
    expect(humanizeReasonCode('IDENTITY_MISMATCH')).toMatch(/differ/i);
    expect(humanizeReasonCode('CUSTOM_POLICY_GAP')).toBe('Custom policy gap');
  });

  it('distinguishes ids_only, no_evidence_found, and source_unavailable states faithfully', () => {
    const record: InvestigationRecord = {
      investigation_id: 11,
      product_name: 'Pulse Drink',
      claim_text: 'Instant hydration boost',
    };

    const idsOnly = mapBackendToEvidenceViewModel(record, {
      status: 'ok',
      claim_analysis: {
        claim_text: 'Instant hydration boost',
        classification: 'Needs verification',
        evidence_ids: ['FSSAI-DOC-99'],
      },
      persuasion_analysis: {},
      voice_response: {},
      claim_herd_analysis: {},
    });
    expect(idsOnly.evidenceLibraryState).toBe('ids_only');
    expect(idsOnly.idOnlyReferences).toEqual(['FSSAI-DOC-99']);

    const noneFound = mapBackendToEvidenceViewModel(record, {
      status: 'ok',
      claim_analysis: {
        claim_text: 'Instant hydration boost',
        classification: 'Needs verification',
        evidence_status: 'no_evidence_found',
        regulatory_evidence: [],
      },
      persuasion_analysis: {},
      voice_response: {},
      claim_herd_analysis: {},
    });
    expect(noneFound.evidenceLibraryState).toBe('no_evidence_found');

    const unavailable = mapBackendToEvidenceViewModel(record, {
      status: 'ok',
      claim_analysis: {
        claim_text: 'Instant hydration boost',
        evidence_status: 'source_unavailable',
      },
      persuasion_analysis: {},
      voice_response: {},
      claim_herd_analysis: {},
    });
    expect(unavailable.evidenceLibraryState).toBe('source_unavailable');
  });

  it('maps product_identity_analysis comparison rows and never converts similarity into percentages', () => {
    const record: InvestigationRecord = {
      investigation_id: 24,
      product_name: 'Glow Drink',
      category: 'Packaged Beverage',
      claim_text: 'Zero sugar energy',
    };
    const analysis: IntelligenceAnalyzeResponse = {
      status: 'ok',
      claim_analysis: {
        claim_text: 'Zero sugar energy',
        classification: 'Likely misleading',
        reason_code: 'EVIDENCE_CONTRADICTS',
        contradictions: ['Label reports 12g sugar per serving'],
        regulatory_evidence: [
          {
            evidence_id: 'REG-1',
            title: 'FSSAI Labelling Rule',
            authority: 'FSSAI',
            passage: 'Zero sugar claims require less than 0.5g sugar per 100ml.',
            url: 'https://fssai.gov.in/rule',
            similarity_score: 0.91,
          },
        ],
      },
      persuasion_analysis: {},
      voice_response: {},
      claim_herd_analysis: {},
      product_identity_analysis: {
        status: 'Discrepancy detected',
        submitted_product: {brand: 'Acme', quantity: '250 ml'},
        reference_product: {brand: 'Acme', quantity: '300 ml'},
        matching_fields: ['Brand'],
        discrepancies: ['Quantity differs'],
        missing_information: ['Manufacturer'],
        barcode_status: 'Valid format only',
        fssai_status: 'Printed number provided',
        recommended_fallback_searches: ['Search Acme 250 ml'],
      },
    };

    const vm = mapBackendToEvidenceViewModel(record, analysis);
    expect(vm.summaryCounts).toEqual({
      supported: 0,
      needsVerification: 0,
      likelyMisleading: 1,
      totalAnalyzed: 1,
    });
    expect(vm.evidenceItems[0]?.similarityNote).toMatch(/not proof/i);
    expect(vm.evidenceItems[0]?.similarityNote).not.toContain('91%');
    expect(vm.productIdentity.comparisonRows).toEqual(
      expect.arrayContaining([
        expect.objectContaining({field: 'Brand', status: 'match'}),
        expect.objectContaining({field: 'Quantity', status: 'discrepancy'}),
      ]),
    );
    expect(vm.productIdentity.fssaiApplicable).toBe(true);
  });
});

describe('EvidenceLookupPage UI behavior', () => {
  it('renders empty state with Start Investigation CTA when no investigation is active and never calls fetch', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderEvidenceLookup();

    expect(screen.getByRole('heading', {name: 'Evidence Lookup'})).toBeInTheDocument();
    expect(screen.getByText('No active investigation yet')).toBeInTheDocument();
    expect(screen.getByRole('link', {name: /Start Investigation/i})).toHaveAttribute(
      'href',
      '/app/investigation',
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('displays active analysis, filters locally, expands long passages, and never reruns analysis API', () => {
    const runSpy = vi.fn();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const longPassage =
      'Detailed regulatory clause regarding promotional substantiation requirements for quantitative product performance claims published in consumer advertising channels across India.';

    renderEvidenceLookup({
      activeInvestigationId: 9,
      activeInvestigation: {
        investigation_id: 9,
        product_name: 'Sample Oil',
        category: 'Hair Care',
        claim_text: 'Reduces fall by 90%',
      },
      analysisResult: {
        status: 'ok',
        claim_analysis: {
          claim_text: 'Reduces fall by 90%',
          claim_type: 'Performance claim',
          classification: 'Needs verification',
          reason_code: 'INSUFFICIENT_EVIDENCE',
          evidence_ids: ['REF-ONLY-12'],
          regulatory_evidence: [
            {
              evidence_id: 'ASCI-1',
              title: 'ASCI Substantiation Code',
              authority: 'ASCI',
              passage: longPassage,
              url: 'https://example.org/asci',
              page_number: 5,
            },
          ],
          missing_information: ['Clinical test duration'],
        },
        persuasion_analysis: {},
        voice_response: {},
        claim_herd_analysis: {},
      },
      runInvestigationAnalysis: runSpy,
    });

    // Header metadata
    expect(screen.getByText('Sample Oil')).toBeInTheDocument();
    expect(screen.getByText('#9')).toBeInTheDocument();

    // Summary count & single-claim disclosure
    expect(screen.getByText(/one claim_text per request/i)).toBeInTheDocument();

    // Expand passage button
    const expandBtn = screen.getByRole('button', {name: /Show full passage/i});
    fireEvent.click(expandBtn);
    expect(screen.getByRole('button', {name: /Hide passage/i})).toHaveAttribute(
      'aria-expanded',
      'true',
    );

    // Reference ID without metadata shown explicitly in both claim refs & IDs-only library block
    expect(screen.getAllByText('REF-ONLY-12').length).toBeGreaterThanOrEqual(2);

    // Local search filter hides non-matching items
    fireEvent.change(screen.getByRole('searchbox'), {target: {value: 'nonexistent-xyz'}});
    expect(screen.getAllByText(/No retrieved items match/i).length).toBeGreaterThanOrEqual(1);

    // Never reruns analysis on mount
    expect(runSpy).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('blocks unsafe javascript: URLs inside EvidenceSourceViewer', () => {
    render(
      <LanguageProvider initialLocale="en">
        <EvidenceSourceViewer
          url="javascript:alert(1)"
          passage="Safe plain text passage"
          isExpanded
        />
      </LanguageProvider>,
    );

    expect(screen.getByText('Safe plain text passage')).toBeInTheDocument();
    expect(screen.queryByRole('link', {name: /Open Original Source/i})).not.toBeInTheDocument();
  });

  it('allows loading fictional sample strictly inside dev preview mode with clear disclaimer', async () => {
    renderEvidenceLookup({}, {isPreviewMode: true});

    const sampleBtn = screen.getByRole('button', {name: /Preview Fictional Evidence Sample/i});
    fireEvent.click(sampleBtn);

    expect(
      await screen.findByText(/Fictional Sample Evidence — Preview Only/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Example Advertising Standards Guideline/i)).toBeInTheDocument();
  });
});
