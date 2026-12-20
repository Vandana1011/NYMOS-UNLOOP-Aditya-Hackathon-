import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {EvidenceSummarySection} from '@/src/components/investigation/report/EvidenceSummarySection';
import {PauseAndReflectModal} from '@/src/components/investigation/report/PauseAndReflectModal';
import {PersuasionAnalysisSection} from '@/src/components/investigation/report/PersuasionAnalysisSection';
import {PreviewModeProvider} from '@/src/context/PreviewModeContext';
import {
  buildManualTextExtraction,
  computePromotionMetrics,
  createEmptyExtractedInfo,
  isFoodCategory,
} from '@/src/services/extractionAdapter';
import type {IntelligenceAnalyzeResponse, InvestigationRecord} from '@/src/types/api.types';
import {ALL_PERSUASION_TECHNIQUES, mapBackendResponseToReport} from '@/src/utils/reportViewModel';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('extractionAdapter deterministic utilities', () => {
  it('computes discount percentage and Buy X Get Y effective cost per item deterministically', () => {
    const discountInfo = createEmptyExtractedInfo('text');
    discountInfo.originalPrice = {value: '₹1,200', provenance: 'user_entered'};
    discountInfo.offerPrice = {value: '600', provenance: 'user_entered'};
    expect(computePromotionMetrics(discountInfo)).toEqual({
      discountPercent: 50,
      effectiveCostPerItem: null,
    });

    const bundleInfo = createEmptyExtractedInfo('text');
    bundleInfo.offerPrice = {value: '300', provenance: 'user_entered'};
    bundleInfo.buyQuantity = {value: '2', provenance: 'user_entered'};
    bundleInfo.getQuantity = {value: '1', provenance: 'user_entered'};
    expect(computePromotionMetrics(bundleInfo)).toEqual({
      discountPercent: null,
      effectiveCostPerItem: 200,
    });

    const empty = createEmptyExtractedInfo('text');
    expect(computePromotionMetrics(empty)).toEqual({
      discountPercent: null,
      effectiveCostPerItem: null,
    });
  });

  it('scopes FSSAI food-category detection away from non-food categories', () => {
    expect(isFoodCategory('Skincare')).toBe(false);
    expect(isFoodCategory('Electronics')).toBe(false);
    expect(isFoodCategory('')).toBe(false);
    expect(isFoodCategory('Packaged food')).toBe(true);
    expect(isFoodCategory('Herbal Beverage')).toBe(true);
    expect(isFoodCategory('Nutrition Supplement')).toBe(true);
  });
});

describe('mapBackendResponseToReport', () => {
  it('maps real backend scores, techniques, triggers, claim classification, evidence, and herd without fabricating missing fields', () => {
    const record: InvestigationRecord = {
      investigation_id: 42,
      product_name: 'Herbal Tea',
      claim_text: 'Hurry! Clinically tested immunity boost.',
      created_at: '2026-12-19T12:00:00Z',
    };

    const analysis: IntelligenceAnalyzeResponse = {
      status: 'ok',
      persuasion_analysis: {
        influence_score: 74,
        influence_level: 'High',
        intervention_required: true,
        techniques: {
          urgency: {
            status: 'detected',
            explanation: 'Applies time pressure.',
            triggers: [{text: 'Hurry!', start: 0, end: 6}],
          },
          scarcity: {
            status: 'not_detected',
          },
        },
      },
      claim_analysis: {
        claim_text: 'Clinically tested immunity boost.',
        classification: 'Needs verification',
        explanation: 'No trial citation attached.',
        missing_information: ['Sample size'],
        evidence: [
          {
            title: 'Public Nutrition Bulletin',
            authority: 'National Health Institute',
            url: 'https://example.org/bulletin',
            page_number: 4,
            verification_status: 'Reviewed',
          },
        ],
      },
      claim_herd_analysis: {
        repeated_count: 2,
        batch_size: 5,
        summary: 'Seen twice in the submitted batch of 5 ads.',
        repeated_claims: [{claim: 'Immunity boost', count: 2}],
      },
      voice_response: {
        en: 'Pause before buying and verify the clinical reference.',
      },
    };

    const report = mapBackendResponseToReport(
      record,
      analysis,
      buildManualTextExtraction('Hurry! Clinically tested immunity boost.'),
      'en',
    );

    expect(report.isSample).toBe(false);
    expect(report.investigationId).toBe(42);
    expect(report.influenceScore).toBe(74);
    expect(report.influenceLevel).toBe('High');
    expect(report.interventionRequired).toBe(true);
    expect(report.persuasionTechniques).toHaveLength(ALL_PERSUASION_TECHNIQUES.length);

    expect(report.persuasionTechniques.find((t) => t.name === 'Urgency')).toMatchObject({
      status: 'detected',
      triggers: [{text: 'Hurry!', start: 0, end: 6}],
    });
    expect(report.persuasionTechniques.find((t) => t.name === 'Scarcity')?.status).toBe(
      'not_detected',
    );
    // Omitted techniques remain strictly unavailable (never guessed).
    expect(report.persuasionTechniques.find((t) => t.name === 'FOMO')?.status).toBe('unavailable');
    expect(report.persuasionTechniques.find((t) => t.name === 'Fake Discount')?.status).toBe(
      'unavailable',
    );

    expect(report.claims[0]).toMatchObject({
      claimText: 'Clinically tested immunity boost.',
      classification: 'Needs verification',
      missingInformation: ['Sample size'],
    });
    expect(report.evidenceState).toBe('available');
    expect(report.evidenceItems[0]?.url).toBe('https://example.org/bulletin');
    expect(report.claimHerd).toMatchObject({
      status: 'available',
      repeatedClaimsCount: 2,
      batchSize: 5,
    });
    expect(report.voiceMessage).toBe('Pause before buying and verify the clinical reference.');
  });
});

describe('Report safety & truthfulness components', () => {
  it('highlights only exact backend triggers as React <mark> elements without injecting HTML', () => {
    const rawClaim = 'Hurry <img src=x onerror=alert(1)> ordinary words remain plain.';
    const {container} = render(
      <PersuasionAnalysisSection
        claimText={rawClaim}
        techniques={[
          {
            name: 'Urgency',
            status: 'detected',
            triggers: [{text: 'Hurry'}],
          },
          {
            name: 'Scarcity',
            status: 'not_detected',
            triggers: [{text: 'ordinary words'}],
          },
        ]}
      />,
    );

    const marks = Array.from(container.querySelectorAll('mark')).map((el) => el.textContent);
    expect(marks).toEqual(['Hurry']);
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText(/<img src=x onerror=alert\(1\)>/i)).toBeInTheDocument();
  });

  it('distinguishes no_evidence_found from source_unavailable and blocks javascript: URLs', () => {
    const {rerender} = render(<EvidenceSummarySection state="no_evidence_found" items={[]} />);
    expect(screen.getByText(/No supporting evidence found/i)).toBeInTheDocument();

    rerender(<EvidenceSummarySection state="source_unavailable" items={[]} />);
    expect(screen.getByText(/Evidence source unavailable/i)).toBeInTheDocument();

    rerender(
      <EvidenceSummarySection
        state="available"
        items={[
          {
            title: 'Unsafe Source',
            url: 'javascript:alert(1)',
          },
          {
            title: 'Safe Source',
            url: 'https://example.org/evidence',
          },
        ]}
      />,
    );

    expect(screen.queryByRole('link', {name: /Unsafe Source/i})).not.toBeInTheDocument();
    expect(screen.getByText('Unsafe Source')).toBeInTheDocument();

    const safeLink = screen.getByRole('link', {name: /Safe Source/i});
    expect(safeLink).toHaveAttribute('href', 'https://example.org/evidence');
    expect(safeLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('submits PauseAndReflectModal to POST /diary/ only when configured and confirms strictly after HTTP 2xx', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.unloop.test');

    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 201,
      headers: new Headers({'content-type': 'application/json'}),
      json: async () => ({diary_id: 9, exposure_type: 'Promotional advertisement'}),
    });
    vi.stubGlobal('fetch', fetchMock);

    const {PauseAndReflectModal: DynamicModal} = await import(
      '@/src/components/investigation/report/PauseAndReflectModal'
    );
    const {PreviewModeProvider: DynamicPreview} = await import('@/src/context/PreviewModeContext');

    render(
      <DynamicPreview isPreviewMode={false}>
        <DynamicModal
          isOpen
          onClose={vi.fn()}
          voiceMessage="Take a moment to check the evidence."
          defaultDescription="Saw 50% off countdown ad"
          defaultSourceUrl=""
        />
      </DynamicPreview>,
    );

    expect(screen.getByText('Take a moment to check the evidence.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', {name: /Save to Diary/i}));

    await waitFor(() => {
      expect(screen.getByText(/Saved to your Exposure Diary on the backend/i)).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.unloop.test/diary/');
    expect(JSON.parse(init.body as string)).toEqual({
      exposure_type: 'Promotional advertisement',
      description: 'Saw 50% off countdown ad',
    });
  });

  it('disables Save to Diary inside development preview mode and avoids calling fetch', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(
      <PreviewModeProvider isPreviewMode>
        <PauseAndReflectModal
          isOpen
          onClose={vi.fn()}
          voiceMessage="Sample voice prompt"
          defaultDescription="Sample note"
        />
      </PreviewModeProvider>,
    );

    expect(screen.getByRole('button', {name: /Save to Diary/i})).toBeDisabled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
