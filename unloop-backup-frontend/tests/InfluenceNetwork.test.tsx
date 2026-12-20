import {fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import {useEffect} from 'react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {AuthProvider} from '@/src/context/AuthContext';
import {InvestigationProvider, useInvestigation} from '@/src/context/InvestigationContext';
import {LanguageProvider} from '@/src/context/LanguageContext';
import {PreviewModeProvider} from '@/src/context/PreviewModeContext';
import {InfluenceNetworkPage} from '@/src/pages/InfluenceNetworkPage';
import * as investigationService from '@/src/services/investigationService';
import * as intelligenceService from '@/src/services/intelligenceService';

function SeededAnalysisHarness() {
  const {runInvestigationAnalysis} = useInvestigation();
  useEffect(() => {
    void runInvestigationAnalysis({
      investigationInput: {
        product_name: 'Radiant Serum',
        claim_text: 'Instant glow in 24 hours',
      },
      analyzeInput: {
        claim_text: 'Instant glow in 24 hours',
        product_context: {category: 'skincare'},
        language: 'en',
      },
    });
  }, [runInvestigationAnalysis]);
  return <InfluenceNetworkPage />;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('InfluenceNetworkPage & Claim Herd Radar', () => {
  it('renders honest empty state and loads clearly labelled fictional aggregate preview without network calls', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <LanguageProvider initialLocale="en">
        <AuthProvider initialState={{isAuthenticated: true, userDisplayName: 'analyst'}}>
          <InvestigationProvider>
            <MemoryRouter initialEntries={['/preview/influence-network']}>
              <PreviewModeProvider isPreviewMode>
                <InfluenceNetworkPage />
              </PreviewModeProvider>
            </MemoryRouter>
          </InvestigationProvider>
        </AuthProvider>
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', {name: 'Influence Network'})).toBeInTheDocument();
    expect(
      screen.getByText('Discover connections behind repeated advertising claims.'),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/Submitted batch only; no persistent cross-ad tracking\./i).length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Tracking evidence unavailable')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: /Preview Fictional Aggregate Sample/i}));

    expect(
      await screen.findByText(/Fictional Aggregate Sample — Preview Only\./i),
    ).toBeInTheDocument();
    expect(screen.getByTestId('claim-herd-radar-svg')).toBeInTheDocument();
    expect(screen.getAllByText('ASCI').length).toBeGreaterThanOrEqual(1);

    // Switch to accessible list view and select the unmapped group
    fireEvent.click(screen.getByRole('button', {name: /Accessible list/i}));
    const rows = screen.getAllByRole('row');
    const unmappedRow = rows.find((row) => row.textContent?.includes('Unmapped'));
    expect(unmappedRow).toBeTruthy();
    fireEvent.click(within(unmappedRow!).getByRole('button', {name: /Inspect/i}));
    const detailsSection = screen.getByRole('region', {name: /Claim Group Details/i});
    expect(within(detailsSection).getByText('Unmapped')).toBeInTheDocument();

    // Test zoom controls in radar view
    fireEvent.click(screen.getByRole('button', {name: /Radar view/i}));
    fireEvent.click(screen.getByRole('button', {name: /Zoom in/i}));
    expect(screen.getByText('125%')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', {name: /Reset view/i}));
    expect(screen.getByText('100%')).toBeInTheDocument();

    // Ensure privacy screening excludes raw personal details
    expect(screen.getByText(/Privacy screening is pattern-based/i)).toBeInTheDocument();
    expect(screen.getByText(/CLAIM_HMAC_SECRET/i)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('allows adding, editing, removing batch records and submits via POST /intelligence/analyze without creating duplicate investigations', async () => {
    const createSpy = vi
      .spyOn(investigationService, 'createInvestigation')
      .mockResolvedValue({investigation_id: 99, product_name: 'Radiant Serum'});

    const analyzeSpy = vi
      .spyOn(intelligenceService, 'analyzeInvestigation')
      .mockImplementation(async (payload) => {
        const count = Array.isArray(payload.claim_herd_records)
          ? payload.claim_herd_records.length
          : 0;
        return {
          status: 'ok',
          claim_analysis: {},
          persuasion_analysis: {},
          voice_response: {},
          claim_herd_analysis: {
            records_received: count,
            records_eligible: count,
            records_excluded: 0,
            excluded_records: [],
            scope: 'Submitted batch only; no persistent cross-ad tracking.',
            repeated_claims:
              count > 0
                ? [
                    {
                      claim_signature: 'abcdef1234567890abcdef1234567890',
                      regulatory_key: 'ASCI::instant_glow',
                      occurrence_count: count,
                      repeated_claim: count > 1,
                    },
                  ]
                : [],
          },
        };
      });

    render(
      <LanguageProvider initialLocale="en">
        <AuthProvider initialState={{isAuthenticated: true, userDisplayName: 'analyst'}}>
          <InvestigationProvider>
            <MemoryRouter initialEntries={['/app/influence-network']}>
              <PreviewModeProvider isPreviewMode={false}>
                <SeededAnalysisHarness />
              </PreviewModeProvider>
            </MemoryRouter>
          </InvestigationProvider>
        </AuthProvider>
      </LanguageProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Claim Herd Summary')).toBeInTheDocument();
    });

    // Add first record
    fireEvent.change(screen.getByLabelText(/Advertisement ID/i), {target: {value: 'ad-100'}});
    fireEvent.change(screen.getByLabelText(/^Category$/i), {target: {value: 'Skincare'}});
    fireEvent.change(screen.getByLabelText(/^Topic$/i), {target: {value: 'Glow'}});
    fireEvent.change(screen.getByLabelText(/Advertisement claim/i), {
      target: {value: 'Instant glow in 24 hours'},
    });
    fireEvent.click(screen.getByRole('button', {name: /Add record/i}));

    // Add second record
    fireEvent.change(screen.getByLabelText(/Advertisement ID/i), {target: {value: 'ad-101'}});
    fireEvent.change(screen.getByLabelText(/^Category$/i), {target: {value: 'Skincare'}});
    fireEvent.change(screen.getByLabelText(/^Topic$/i), {target: {value: 'Glow'}});
    fireEvent.change(screen.getByLabelText(/Advertisement claim/i), {
      target: {value: 'Instant glow in 24 hours'},
    });
    fireEvent.click(screen.getByRole('button', {name: /Add record/i}));

    // Edit second record
    fireEvent.click(screen.getByRole('button', {name: /Edit record ad-101/i}));
    fireEvent.change(screen.getByLabelText(/^Topic$/i), {target: {value: 'Brightening'}});
    fireEvent.click(screen.getByRole('button', {name: /Update record/i}));
    expect(screen.getByText('Brightening')).toBeInTheDocument();

    // Remove second record
    fireEvent.click(screen.getByRole('button', {name: /Remove record ad-101/i}));
    expect(screen.queryByText('ad-101')).not.toBeInTheDocument();

    // Submit batch
    expect(createSpy).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', {name: /Compare Batch/i}));

    await waitFor(() => {
      expect(analyzeSpy).toHaveBeenCalledTimes(2);
    });

    // Must NOT create duplicate investigation records
    expect(createSpy).toHaveBeenCalledTimes(1);

    // Must preserve original analysis payload and include claim_herd_records
    const secondPayload = analyzeSpy.mock.calls[1][0];
    expect(secondPayload.claim_text).toBe('Instant glow in 24 hours');
    expect(secondPayload.product_context).toEqual({category: 'skincare'});
    expect(secondPayload.claim_herd_records).toEqual([
      {
        ad_id: 'ad-100',
        claim: 'Instant glow in 24 hours',
        category: 'Skincare',
        topic: 'Glow',
      },
    ]);
  });
});
