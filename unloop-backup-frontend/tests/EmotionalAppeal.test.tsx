import {fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import {useEffect} from 'react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {VoiceCompanion} from '@/src/components/voice/VoiceCompanion';
import {AuthProvider} from '@/src/context/AuthContext';
import {
  InvestigationContext,
  InvestigationProvider,
  useInvestigation,
} from '@/src/context/InvestigationContext';
import {LanguageProvider} from '@/src/context/LanguageContext';
import {EmotionalAppealPage} from '@/src/pages/EmotionalAppealPage';
import {AppRoutes} from '@/src/routes/AppRoutes';
import {setApiAccessToken} from '@/src/services/apiClient';
import type {IntelligenceAnalyzeResponse, InvestigationRecord} from '@/src/types/api.types';
import type {BackendVoiceResponse} from '@/src/types/voice';
import {mapBackendToVoiceViewModel, selectMatchingBrowserVoice} from '@/src/utils/voiceEngine';

function mockVoice(
  lang: string,
  name: string,
  {isDefault = false, localService = true} = {},
): SpeechSynthesisVoice {
  return {
    lang,
    name,
    default: isDefault,
    localService,
    voiceURI: name,
  } as SpeechSynthesisVoice;
}

interface SpokenUtterance {
  text: string;
  lang: string;
  rate: number;
  voice: SpeechSynthesisVoice | null;
}

function createSpeechSynthesisMock(initialVoices: SpeechSynthesisVoice[]) {
  let currentVoices = initialVoices;
  const listeners = new Map<string, Set<() => void>>();
  const spoken: SpokenUtterance[] = [];

  const cancel = vi.fn();
  const pause = vi.fn();
  const resume = vi.fn();
  const speak = vi.fn((utterance: SpokenUtterance) => {
    spoken.push({
      text: utterance.text,
      lang: utterance.lang,
      rate: utterance.rate,
      voice: utterance.voice,
    });
  });
  const getVoices = vi.fn(() => currentVoices);
  const addEventListener = vi.fn((event: string, cb: () => void) => {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event)!.add(cb);
  });
  const removeEventListener = vi.fn((event: string, cb: () => void) => {
    listeners.get(event)?.delete(cb);
  });

  const emitVoicesChanged = (nextVoices: SpeechSynthesisVoice[]) => {
    currentVoices = nextVoices;
    listeners.get('voiceschanged')?.forEach((cb) => cb());
  };

  class MockUtterance {
    text: string;
    lang = '';
    rate = 1;
    voice: SpeechSynthesisVoice | null = null;
    onstart: (() => void) | null = null;
    onpause: (() => void) | null = null;
    onresume: (() => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }

  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    writable: true,
    value: {
      cancel,
      speak,
      pause,
      resume,
      getVoices,
      addEventListener,
      removeEventListener,
    },
  });

  Object.defineProperty(window, 'SpeechSynthesisUtterance', {
    configurable: true,
    writable: true,
    value: MockUtterance,
  });

  return {cancel, speak, pause, resume, getVoices, spoken, emitVoicesChanged};
}

function removeSpeechSynthesisMock() {
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    writable: true,
    value: undefined,
  });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {
    configurable: true,
    writable: true,
    value: undefined,
  });
}

const SAMPLE_EN: BackendVoiceResponse = {
  language: 'en',
  locale: 'en-IN',
  influence_score: 76,
  intervention_required: true,
  voice_message: 'Pause and review the evidence before deciding.',
  source: 'generate_voice_message',
  detected_techniques: ['Emotional Appeal'],
  validation_status: 'validated',
  validation_reason: null,
};

const SAMPLE_TE: BackendVoiceResponse = {
  language: 'te',
  locale: 'te-IN',
  influence_score: 76,
  intervention_required: true,
  voice_message: 'నిర్ణయం తీసుకునే ముందు కాసేపు ఆగి ఆధారాలను పరిశీలించండి.',
  source: 'generate_voice_message',
  detected_techniques: ['Emotional Appeal'],
  validation_status: 'validated',
  validation_reason: null,
};

const SAMPLE_HI: BackendVoiceResponse = {
  language: 'hi',
  locale: 'hi-IN',
  influence_score: 76,
  intervention_required: true,
  voice_message: 'निर्णय लेने से पहले थोड़ा रुकें और साक्ष्यों की जाँच करें।',
  source: 'generate_voice_message',
  detected_techniques: ['Emotional Appeal'],
  validation_status: 'validated',
  validation_reason: null,
};

beforeEach(() => {
  window.localStorage.clear();
  setApiAccessToken(null);
});

afterEach(() => {
  removeSpeechSynthesisMock();
  setApiAccessToken(null);
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('selectMatchingBrowserVoice', () => {
  it('matches exact BCP-47 locale (including Android underscore tags) and blocks English fallback for te-IN/hi-IN', () => {
    const enUS = mockVoice('en-US', 'English US', {isDefault: true});
    const enIN = mockVoice('en-IN', 'English India');
    const teUnderscore = mockVoice('te_IN', 'Telugu India');
    const hiIN = mockVoice('hi-IN', 'Hindi India');

    expect(selectMatchingBrowserVoice([enUS, enIN, hiIN], 'en-IN')?.name).toBe('English India');
    expect(selectMatchingBrowserVoice([enUS, enIN], 'en-GB')?.name).toBe('English US');
    expect(selectMatchingBrowserVoice([enUS, teUnderscore], 'te-IN')?.name).toBe('Telugu India');
    expect(selectMatchingBrowserVoice([enUS, hiIN], 'hi-IN')?.name).toBe('Hindi India');
    // Strictly null when Telugu/Hindi voice is missing — never falls back to English
    expect(selectMatchingBrowserVoice([enUS, enIN, hiIN], 'te-IN')).toBeNull();
    expect(selectMatchingBrowserVoice([enUS, enIN], 'hi-IN')).toBeNull();
    expect(selectMatchingBrowserVoice([], 'en-IN')).toBeNull();
  });
});

describe('mapBackendToVoiceViewModel', () => {
  it('reads confirmed backend fields, preserves externalCache, and never computes intervention_required client-side', () => {
    const record: InvestigationRecord = {
      investigation_id: 42,
      product_name: 'Calm Herbal Drops',
      product_url: 'https://example.com/calm-drops',
      claim_text: 'Feel peaceful tonight — only 1 left!',
    };
    const analysis: IntelligenceAnalyzeResponse = {
      status: 'ok',
      claim_analysis: {},
      persuasion_analysis: {
        influence_score: 92,
        intervention_required: false,
        techniques: {
          emotional_appeal: {
            status: 'detected',
            explanation: 'Links the drops to emotional peace.',
            triggers: ['Feel peaceful tonight'],
          },
        },
      },
      voice_response: {
        language: 'en',
        locale: 'en-IN',
        influence_score: 92,
        intervention_required: false,
        voice_message: 'Take a moment to review the claims before deciding.',
        source: 'generate_voice_message',
        detected_techniques: ['Emotional Appeal'],
        validation_status: 'validated',
        validation_reason: 'Matches persuasion_analysis output.',
      },
      claim_herd_analysis: {},
    };

    const vm = mapBackendToVoiceViewModel(record, analysis, 'te', {te: SAMPLE_TE});
    expect(vm.influenceScore).toBe(92);
    // Must stay false even with a high influence score of 92
    expect(vm.interventionRequired).toBe(false);
    expect(vm.cachedMessagesByLanguage.en?.voice_message).toBe(
      'Take a moment to review the claims before deciding.',
    );
    expect(vm.cachedMessagesByLanguage.te?.voice_message).toBe(SAMPLE_TE.voice_message);
    expect(vm.voiceResponse?.language).toBe('te');
    expect(vm.emotionalAppealStatus).toBe('detected');
  });
});

describe('Multilingual Voice Companion Playback & UI Isolation', () => {
  it('plays actual native English, Telugu, and Hindi speech with matching voices while keeping visible UI and primary transcript in English', async () => {
    const enVoice = mockVoice('en-IN', 'Rishi', {isDefault: true});
    const teVoice = mockVoice('te-IN', 'Geeta');
    const hiVoice = mockVoice('hi-IN', 'Lekha');
    const speechMock = createSpeechSynthesisMock([enVoice, teVoice, hiVoice]);

    render(
      <LanguageProvider initialLocale="en">
        <VoiceCompanion
          cachedMessagesByLanguage={{
            en: SAMPLE_EN,
            te: SAMPLE_TE,
            hi: SAMPLE_HI,
          }}
        />
      </LanguageProvider>,
    );

    // 1. English playback
    fireEvent.click(screen.getByRole('button', {name: /^Play$/i}));
    expect(speechMock.spoken).toHaveLength(1);
    expect(speechMock.spoken[0]).toMatchObject({
      text: SAMPLE_EN.voice_message,
      lang: 'en-IN',
      voice: enVoice,
    });

    // 2. Switch to Telugu audio -> cancels previous speech, UI stays English, primary transcript stays English
    fireEvent.click(screen.getByRole('radio', {name: /తెలుగు/i}));
    await waitFor(() => {
      expect(speechMock.cancel).toHaveBeenCalled();
    });
    expect(screen.getByText('Vernacular Voice Companion')).toBeInTheDocument();
    expect(screen.getByText('Voice Transcript (English)')).toBeInTheDocument();
    expect(screen.getByText(/Pause and review the evidence before deciding\./)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: /^Play$/i}));
    expect(speechMock.spoken).toHaveLength(2);
    expect(speechMock.spoken[1]).toMatchObject({
      text: SAMPLE_TE.voice_message,
      lang: 'te-IN',
      voice: teVoice,
    });

    // 3. Switch to Hindi audio -> cancels previous speech, UI stays English, primary transcript stays English
    const cancelCountBeforeHindi = speechMock.cancel.mock.calls.length;
    fireEvent.click(screen.getByRole('radio', {name: /हिन्दी/i}));
    await waitFor(() => {
      expect(speechMock.cancel.mock.calls.length).toBeGreaterThan(cancelCountBeforeHindi);
    });
    expect(screen.getByText('Vernacular Voice Companion')).toBeInTheDocument();
    expect(screen.getByText('Voice Transcript (English)')).toBeInTheDocument();
    expect(screen.getByText(/Pause and review the evidence before deciding\./)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: /^Play$/i}));
    expect(speechMock.spoken).toHaveLength(3);
    expect(speechMock.spoken[2]).toMatchObject({
      text: SAMPLE_HI.voice_message,
      lang: 'hi-IN',
      voice: hiVoice,
    });
  });

  it('handles async voiceschanged event so Telugu playback activates once voice loads', async () => {
    const speechMock = createSpeechSynthesisMock([]);
    const teVoice = mockVoice('te-IN', 'Microsoft Shruti - Telugu (India)');

    render(
      <LanguageProvider initialLocale="en">
        <VoiceCompanion
          audioLanguage="te"
          cachedMessagesByLanguage={{en: SAMPLE_EN, te: SAMPLE_TE}}
        />
      </LanguageProvider>,
    );

    expect(screen.getByRole('button', {name: /^Play$/i})).toBeDisabled();

    // Simulate browser asynchronously firing voiceschanged
    speechMock.emitVoicesChanged([teVoice]);

    await waitFor(() => {
      expect(screen.getByRole('button', {name: /^Play$/i})).not.toBeDisabled();
    });

    fireEvent.click(screen.getByRole('button', {name: /^Play$/i}));
    expect(speechMock.spoken[0]).toMatchObject({
      text: SAMPLE_TE.voice_message,
      lang: 'te-IN',
      voice: teVoice,
    });
  });

  it('retains both English transcript and native Telugu text when matching Telugu voice is missing', async () => {
    createSpeechSynthesisMock([mockVoice('en-US', 'English US', {isDefault: true})]);

    render(
      <LanguageProvider initialLocale="en">
        <VoiceCompanion
          audioLanguage="te"
          cachedMessagesByLanguage={{en: SAMPLE_EN, te: SAMPLE_TE}}
        />
      </LanguageProvider>,
    );

    expect(screen.getByText(/Pause and review the evidence before deciding\./)).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /^Play$/i})).toBeDisabled();
    await waitFor(() => {
      expect(screen.getByText(/No installed voice found for this locale/i)).toBeInTheDocument();
      expect(screen.getByTestId('native-audio-transcript')).toHaveTextContent(
        SAMPLE_TE.voice_message,
      );
    });
  });

  it('keeps UI and transcripts readable when Web Speech API is unsupported', () => {
    removeSpeechSynthesisMock();

    render(
      <LanguageProvider initialLocale="en">
        <VoiceCompanion
          audioLanguage="hi"
          cachedMessagesByLanguage={{en: SAMPLE_EN, hi: SAMPLE_HI}}
        />
      </LanguageProvider>,
    );

    expect(screen.getByText(/Pause and review the evidence before deciding\./)).toBeInTheDocument();
    expect(screen.getByTestId('native-audio-transcript')).toHaveTextContent(
      SAMPLE_HI.voice_message,
    );
    expect(screen.getByText(/Speech synthesis is unsupported in this browser/i)).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /^Play$/i})).toBeDisabled();
  });
});

describe('InvestigationContext Per-Language Voice Fetch & Caching', () => {
  it('fetches Telugu & Hindi via POST /intelligence/analyze with original payload and caches without calling POST /investigations/ again', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.unloop.test');

    const fetchMock = vi
      .fn()
      // 1. POST /investigations/ (must ONLY happen ONCE)
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        headers: new Headers({'content-type': 'application/json'}),
        json: async () => ({investigation_id: 55, product_name: 'Herb Tea', claim_text: 'Buy now'}),
      })
      // 2. Initial POST /intelligence/analyze (en)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({'content-type': 'application/json'}),
        json: async () => ({
          status: 'ok',
          claim_analysis: {},
          persuasion_analysis: {influence_score: 76, intervention_required: false},
          voice_response: SAMPLE_EN,
          claim_herd_analysis: {},
        }),
      })
      // 3. Language-specific POST /intelligence/analyze (te)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({'content-type': 'application/json'}),
        json: async () => ({
          status: 'ok',
          claim_analysis: {},
          persuasion_analysis: {influence_score: 76, intervention_required: false},
          voice_response: SAMPLE_TE,
          claim_herd_analysis: {},
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    const {setApiAccessToken: setDynamicToken} = await import('@/src/services/apiClient');
    const {LanguageProvider: DynamicLang} = await import('@/src/context/LanguageContext');
    const {AuthProvider: DynamicAuth} = await import('@/src/context/AuthContext');
    const {
      InvestigationProvider: DynamicProvider,
      useInvestigation: useDynamicInv,
    } = await import('@/src/context/InvestigationContext');
    const {EmotionalAppealPage: DynamicPage} = await import('@/src/pages/EmotionalAppealPage');
    setDynamicToken('jwt-multilingual-test');

    function Bootstrap() {
      const {runInvestigationAnalysis} = useDynamicInv();
      useEffect(() => {
        void runInvestigationAnalysis({
          investigationInput: {product_name: 'Herb Tea', claim_text: 'Buy now'},
          analyzeInput: {
            claim_text: 'Buy now',
            product_context: {product_name: 'Herb Tea'},
            language: 'en',
          },
        }).catch(() => undefined);
      }, [runInvestigationAnalysis]);
      return null;
    }

    render(
      <DynamicLang initialLocale="en">
        <DynamicAuth initialState={{isAuthenticated: true, accessToken: 'jwt-multilingual-test'}}>
          <DynamicProvider>
            <MemoryRouter initialEntries={['/app/emotional-appeal']}>
              <Bootstrap />
              <DynamicPage />
            </MemoryRouter>
          </DynamicProvider>
        </DynamicAuth>
      </DynamicLang>,
    );

    await waitFor(() => {
      expect(
        screen.getAllByText(/Pause and review the evidence before deciding\./).length,
      ).toBeGreaterThanOrEqual(1);
    });

    // Switch audio language to Telugu -> calls POST /intelligence/analyze (te), NOT POST /investigations/
    fireEvent.click(screen.getByRole('radio', {name: /తెలుగు/i}));

    await waitFor(() => {
      const analyzeCalls = fetchMock.mock.calls.filter(([url]) =>
        String(url).endsWith('/intelligence/analyze'),
      );
      expect(analyzeCalls).toHaveLength(2);
    });

    const investigationCalls = fetchMock.mock.calls.filter(([url]) =>
      String(url).endsWith('/investigations/'),
    );
    expect(investigationCalls).toHaveLength(1);

    const teBody = JSON.parse(
      (
        fetchMock.mock.calls.filter(([url]) =>
          String(url).endsWith('/intelligence/analyze'),
        )[1][1] as RequestInit
      ).body as string,
    );
    expect(teBody).toMatchObject({
      claim_text: 'Buy now',
      product_context: {product_name: 'Herb Tea'},
      language: 'te',
    });

    // English UI & primary transcript MUST stay intact
    expect(screen.getByRole('heading', {level: 1, name: 'Emotional Appeal'})).toBeInTheDocument();
    expect(screen.getByText('Pause. Reflect. Decide with clarity.')).toBeInTheDocument();
    expect(
      screen.getAllByText(/Pause and review the evidence before deciding\./).length,
    ).toBeGreaterThanOrEqual(1);

    // Switching back to English then Telugu again must hit CACHE (no 3rd analyze call)
    fireEvent.click(screen.getAllByRole('radio', {name: /English/i})[0]);
    fireEvent.click(screen.getAllByRole('radio', {name: /తెలుగు/i})[0]);
    expect(
      fetchMock.mock.calls.filter(([url]) => String(url).endsWith('/intelligence/analyze')),
    ).toHaveLength(2);
  });
});

describe('EmotionalAppealPage, PauseAndReflectModal & Dev Preview', () => {
  it('renders an honest empty state with zero fetch calls when no investigation is active', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <LanguageProvider initialLocale="en">
        <AuthProvider initialState={{isAuthenticated: true, userDisplayName: 'Kavya'}}>
          <InvestigationProvider>
            <MemoryRouter initialEntries={['/app/emotional-appeal']}>
              <EmotionalAppealPage />
            </MemoryRouter>
          </InvestigationProvider>
        </AuthProvider>
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', {name: 'Emotional Appeal'})).toBeInTheDocument();
    expect(screen.getByText('Pause. Reflect. Decide with clarity.')).toBeInTheDocument();
    expect(screen.getByText('No active investigation yet')).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('opens PauseAndReflectModal once per investigation, syncs selected audio language, and stops speech on Pause', async () => {
    const speechMock = createSpeechSynthesisMock([
      mockVoice('en-IN', 'Rishi', {isDefault: true}),
      mockVoice('hi-IN', 'Lekha'),
    ]);

    const record: InvestigationRecord = {
      investigation_id: 108,
      product_name: 'Night Glow Elixir',
      claim_text: 'Restore your confidence tonight — last 2 bottles!',
    };
    const analysis: IntelligenceAnalyzeResponse = {
      status: 'ok',
      claim_analysis: {},
      persuasion_analysis: {
        influence_score: 81,
        intervention_required: true,
        techniques: {
          emotional_appeal: {
            status: 'detected',
            triggers: ['Restore your confidence tonight'],
          },
        },
      },
      voice_response: {...SAMPLE_EN},
      claim_herd_analysis: {},
    };

    render(
      <LanguageProvider initialLocale="en">
        <AuthProvider initialState={{isAuthenticated: true, userDisplayName: 'Kavya'}}>
          <InvestigationContext.Provider
            value={{
              activeInvestigationId: record.investigation_id,
              activeInvestigation: record,
              analysisResult: analysis,
              audioLanguage: 'hi',
              voiceResponsesByLanguage: {en: SAMPLE_EN, hi: SAMPLE_HI},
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
            }}
          >
            <MemoryRouter initialEntries={['/app/emotional-appeal']}>
              <EmotionalAppealPage />
            </MemoryRouter>
          </InvestigationContext.Provider>
        </AuthProvider>
      </LanguageProvider>,
    );

    const dialog = await screen.findByRole('dialog', {name: /Pause and Reflect/i});
    // Modal inherits Hindi audio language while keeping ALL modal labels in English
    expect(within(dialog).getByRole('radio', {name: /हिन्दी/i})).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(within(dialog).getByText('Voice Transcript (English)')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', {name: /^Play$/i}));
    expect(speechMock.spoken[0]).toMatchObject({
      text: SAMPLE_HI.voice_message,
      lang: 'hi-IN',
    });

    // Pause action stops speech cleanly inside the modal
    const pauseButtons = within(dialog).getAllByRole('button', {name: /^Pause$/i});
    fireEvent.click(pauseButtons[pauseButtons.length - 1]);
    await waitFor(() => {
      expect(speechMock.cancel).toHaveBeenCalled();
    });

    // Dismiss via Continue Anyway — does not reopen automatically for #108
    fireEvent.click(within(dialog).getByRole('button', {name: /Continue Anyway/i}));
    expect(screen.queryByRole('dialog', {name: /Pause and Reflect/i})).not.toBeInTheDocument();
  });

  it('submits POST /diary/ from PauseAndReflectModal and confirms strictly after HTTP 2xx', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.unloop.test');

    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 201,
      headers: new Headers({'content-type': 'application/json'}),
      json: async () => ({diary_id: 9, exposure_type: 'Promotional advertisement'}),
    });
    vi.stubGlobal('fetch', fetchMock);

    const {setApiAccessToken: setDynamicToken} = await import('@/src/services/apiClient');
    const {PauseAndReflectModal: DynamicModal} = await import(
      '@/src/components/voice/PauseAndReflectModal'
    );
    setDynamicToken('jwt-test-token');

    render(
      <LanguageProvider initialLocale="en">
        <DynamicModal
          isOpen
          onClose={vi.fn()}
          cachedMessagesByLanguage={{}}
          defaultDescription="Urgent emotional claim"
          defaultSourceUrl="https://example.com/ad"
        />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByRole('button', {name: /Save to Diary/i}));

    await waitFor(() => {
      expect(
        screen.getByText(/Saved to your Exposure Diary on the backend\./i),
      ).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.unloop.test/diary/');
    expect(init.method).toBe('POST');
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer jwt-test-token');
  });

  it('supports English, Telugu, and Hindi playback in dev preview while keeping the entire UI in English', async () => {
    const enVoice = mockVoice('en-IN', 'Rishi', {isDefault: true});
    const teVoice = mockVoice('te-IN', 'Geeta');
    const hiVoice = mockVoice('hi-IN', 'Lekha');
    const speechMock = createSpeechSynthesisMock([enVoice, teVoice, hiVoice]);
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <LanguageProvider initialLocale="en">
        <AuthProvider>
          <InvestigationProvider>
            <MemoryRouter initialEntries={['/preview/emotional-appeal']}>
              <AppRoutes />
            </MemoryRouter>
          </InvestigationProvider>
        </AuthProvider>
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByRole('button', {name: /Preview Fictional Voice Sample/i}));

    expect(
      await screen.findByText(/Fictional Sample Voice Companion — Preview Only\./i),
    ).toBeInTheDocument();

    // Switch to Telugu audio -> UI headings & English transcript stay strictly English
    fireEvent.click(screen.getByRole('radio', {name: /తెలుగు/i}));
    expect(
      screen.getByRole('heading', {level: 1, name: 'Emotional Appeal'}),
    ).toBeInTheDocument();
    expect(screen.getByText('Pause. Reflect. Decide with clarity.')).toBeInTheDocument();
    expect(screen.getByText('Reflection Prompts')).toBeInTheDocument();
    expect(screen.getByText(/Fictional preview message:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: /^Play$/i}));
    expect(speechMock.spoken[0].lang).toBe('te-IN');
    expect(speechMock.spoken[0].text).toContain('కల్పిత ప్రివ్యూ సందేశం');

    // Switch to Hindi audio -> UI headings & English transcript stay strictly English
    fireEvent.click(screen.getByRole('radio', {name: /हिन्दी/i}));
    expect(
      screen.getByRole('heading', {level: 1, name: 'Emotional Appeal'}),
    ).toBeInTheDocument();
    expect(screen.getByText('Reflection Prompts')).toBeInTheDocument();
    expect(screen.getByText(/Fictional preview message:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: /^Play$/i}));
    expect(speechMock.spoken[1].lang).toBe('hi-IN');
    expect(speechMock.spoken[1].text).toContain('काल्पनिक पूर्वावलोकन संदेश');

    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
