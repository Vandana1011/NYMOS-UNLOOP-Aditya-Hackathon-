import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {useInvestigation} from '@/src/context/InvestigationContext';
import {API_ENDPOINTS} from '@/src/types/api.types';

function createJsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({'content-type': 'application/json'}),
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as Response;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('UNLOOP FastAPI Shared Backend Integration', () => {
  it('preserves exact endpoint paths including required trailing slashes', () => {
    expect(API_ENDPOINTS.health).toBe('/health');
    expect(API_ENDPOINTS.protected).toBe('/protected');
    expect(API_ENDPOINTS.authRegister).toBe('/auth/register');
    expect(API_ENDPOINTS.authLogin).toBe('/auth/login');
    expect(API_ENDPOINTS.investigations).toBe('/investigations/');
    expect(API_ENDPOINTS.investigationById(42)).toBe('/investigations/42');
    expect(API_ENDPOINTS.intelligenceAnalyze).toBe('/intelligence/analyze');
    expect(API_ENDPOINTS.diary).toBe('/diary/');
    expect(API_ENDPOINTS.decisions).toBe('/decisions/');
  });

  it('reports BACKEND_UNAVAILABLE honestly when VITE_API_BASE_URL is unset', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', '');

    const {checkBackendHealth} = await import('@/src/services/apiClient');

    await expect(checkBackendHealth()).rejects.toMatchObject({
      name: 'ApiClientError',
      code: 'BACKEND_UNAVAILABLE',
      status: null,
    });
  });

  it('omits Authorization header on GET /health and attaches Bearer token on protected routes', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.unloop.test');

    const fetchMock = vi.fn().mockImplementation(async () => createJsonResponse({status: 'ok'}));
    vi.stubGlobal('fetch', fetchMock);

    const {setApiAccessToken, checkBackendHealth} = await import('@/src/services/apiClient');
    const {validateProtectedSession} = await import('@/src/services/authService');

    setApiAccessToken('jwt-sample-token');

    await checkBackendHealth();
    await validateProtectedSession();

    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [healthUrl, healthInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(healthUrl).toBe('https://api.unloop.test/health');
    expect((healthInit.headers as Record<string, string>).Authorization).toBeUndefined();

    const [protectedUrl, protectedInit] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(protectedUrl).toBe('https://api.unloop.test/protected');
    expect((protectedInit.headers as Record<string, string>).Authorization).toBe(
      'Bearer jwt-sample-token',
    );
  });

  it('parses FastAPI 422 validation error arrays and maps 401/403 handlers distinctly', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.unloop.test');

    const onUnauthorized = vi.fn();
    const onForbidden = vi.fn();

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        createJsonResponse(
          {
            detail: [
              {loc: ['body', 'claim_text'], msg: 'field required'},
              {loc: ['body', 'language'], msg: 'invalid choice'},
            ],
          },
          422,
        ),
      )
      .mockResolvedValueOnce(createJsonResponse({detail: 'Token expired'}, 401))
      .mockResolvedValueOnce(createJsonResponse({detail: 'Forbidden'}, 403));

    vi.stubGlobal('fetch', fetchMock);

    const {apiRequest, setUnauthorizedHandler, setForbiddenHandler} = await import(
      '@/src/services/apiClient'
    );
    setUnauthorizedHandler(onUnauthorized);
    setForbiddenHandler(onForbidden);

    await expect(apiRequest('/investigations/', {method: 'POST', body: {}})).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      status: 422,
      detail: 'claim_text: field required; language: invalid choice',
    });

    await expect(apiRequest('/protected')).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
      status: 401,
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(onForbidden).not.toHaveBeenCalled();

    await expect(apiRequest('/investigations/99')).rejects.toMatchObject({
      code: 'FORBIDDEN',
      status: 403,
    });
    expect(onForbidden).toHaveBeenCalledTimes(1);
  });

  it('supports AbortController cancellation with normalized ABORTED code', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.unloop.test');

    const fetchMock = vi.fn().mockImplementation(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal?.addEventListener('abort', () => {
            const err = new Error('The operation was aborted.');
            err.name = 'AbortError';
            reject(err);
          });
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const {listInvestigations} = await import('@/src/services/investigationService');
    const controller = new AbortController();
    const promise = listInvestigations(controller.signal);
    controller.abort();

    await expect(promise).rejects.toMatchObject({
      code: 'ABORTED',
      status: null,
    });
  });

  it('validates inputs strictly across investigation, intelligence, diary, and decision services', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.unloop.test');
    const fetchMock = vi.fn().mockResolvedValue(createJsonResponse({investigation_id: 1}));
    vi.stubGlobal('fetch', fetchMock);

    const {createInvestigation, getInvestigationById} = await import(
      '@/src/services/investigationService'
    );
    const {analyzeInvestigation} = await import('@/src/services/intelligenceService');
    const {createDiaryEntry, listDiaryEntries} = await import('@/src/services/diaryService');
    const {createDecision, listDecisions} = await import('@/src/services/decisionService');

    await expect(
      createInvestigation({product_name: 'x'.repeat(256)}),
    ).rejects.toMatchObject({code: 'VALIDATION_ERROR'});
    await expect(
      createInvestigation({product_url: 'javascript:alert(1)'}),
    ).rejects.toMatchObject({code: 'VALIDATION_ERROR'});
    await expect(getInvestigationById(0)).rejects.toMatchObject({code: 'VALIDATION_ERROR'});

    await expect(
      analyzeInvestigation({claim_text: '   ', product_context: {}}),
    ).rejects.toMatchObject({code: 'VALIDATION_ERROR'});
    await expect(
      analyzeInvestigation({
        claim_text: 'Limited offer',
        product_context: {},
        claim_herd_records: Array.from({length: 501}, () => ({})),
      }),
    ).rejects.toMatchObject({code: 'VALIDATION_ERROR'});

    await expect(createDiaryEntry({exposure_type: ''})).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
    });
    await expect(
      createDiaryEntry({exposure_type: 'ad', source_url: 'data:text/html,hi'}),
    ).rejects.toMatchObject({code: 'VALIDATION_ERROR'});

    await expect(
      createDecision({investigation_id: -3, decision: 'POSTPONED'}),
    ).rejects.toMatchObject({code: 'VALIDATION_ERROR'});

    // None of the invalid inputs should have fired a network call.
    expect(fetchMock).not.toHaveBeenCalled();

    // Valid calls preserve exact trailing slashes and default flags.
    fetchMock.mockResolvedValueOnce(
      createJsonResponse({
        status: 'ok',
        claim_analysis: {},
        persuasion_analysis: {},
        voice_response: {},
        claim_herd_analysis: {},
      }),
    );
    await analyzeInvestigation({
      claim_text: 'Clinically proven overnight',
      product_context: {raw: 'opaque'},
      language: 'en',
    });
    const [analyzeUrl, analyzeInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(analyzeUrl).toBe('https://api.unloop.test/intelligence/analyze');
    expect(JSON.parse(analyzeInit.body as string)).toEqual({
      claim_text: 'Clinically proven overnight',
      product_context: {raw: 'opaque'},
      language: 'en',
      include_identity_regulatory_evidence: false,
    });

    fetchMock.mockResolvedValueOnce(createJsonResponse([{exposure_type: 'banner'}]));
    await listDiaryEntries();
    expect(fetchMock.mock.calls[1][0]).toBe('https://api.unloop.test/diary/');

    fetchMock.mockResolvedValueOnce(
      createJsonResponse([{investigation_id: 1, decision: 'NOT_PURCHASED'}]),
    );
    await listDecisions();
    expect(fetchMock.mock.calls[2][0]).toBe('https://api.unloop.test/decisions/');
  });

  it('runs POST /investigations/ then POST /intelligence/analyze and caches fetches in InvestigationContext', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.unloop.test');

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        createJsonResponse(
          {investigation_id: 12, product_name: 'Serum X', claim_text: '2x faster'},
          201,
        ),
      )
      .mockResolvedValueOnce(
        createJsonResponse({
          status: 'complete',
          claim_analysis: {verdict: 'insufficient_evidence'},
          persuasion_analysis: {cues: ['urgency']},
          voice_response: {},
          claim_herd_analysis: {},
          product_identity_analysis: {matched: false},
        }),
      );
    vi.stubGlobal('fetch', fetchMock);

    const {AuthProvider} = await import('@/src/context/AuthContext');
    const {InvestigationProvider, useInvestigation: useDynamicInvestigation} = await import(
      '@/src/context/InvestigationContext'
    );

    function Harness() {
      const ctx = useDynamicInvestigation();
      return (
        <div>
          <button
            type="button"
            onClick={() =>
              void ctx.runInvestigationAnalysis({
                investigationInput: {
                  product_name: 'Serum X',
                  product_url: 'https://example.com/serum',
                  claim_text: '2x faster',
                },
                analyzeInput: {
                  product_context: {category: 'skincare'},
                  language: 'en',
                },
              })
            }
          >
            Run workflow
          </button>
          <button type="button" onClick={() => void ctx.fetchInvestigationById(12)}>
            Fetch cached
          </button>
          <div data-testid="active-id">{ctx.activeInvestigationId ?? 'none'}</div>
          <div data-testid="analysis-status">{ctx.analysisResult?.status ?? 'none'}</div>
        </div>
      );
    }

    render(
      <AuthProvider initialState={{isAuthenticated: true, accessToken: 'tok-123', userDisplayName: 'Asha'}}>
        <InvestigationProvider>
          <Harness />
        </InvestigationProvider>
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole('button', {name: /Run workflow/i}));

    await waitFor(() => {
      expect(screen.getByTestId('analysis-status')).toHaveTextContent('complete');
    });

    expect(screen.getByTestId('active-id')).toHaveTextContent('12');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.unloop.test/investigations/');
    expect(fetchMock.mock.calls[1][0]).toBe('https://api.unloop.test/intelligence/analyze');

    // Cached retrieval must not trigger a duplicate network request.
    fireEvent.click(screen.getByRole('button', {name: /Fetch cached/i}));
    await waitFor(() => {
      expect(screen.getByTestId('active-id')).toHaveTextContent('12');
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('verifies protected routes server-side via GET /protected (200, 401 redirect, 403 denied)', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.unloop.test');

    const {AuthProvider} = await import('@/src/context/AuthContext');
    const {ProtectedRoute} = await import('@/src/routes/ProtectedRoute');

    const renderGuard = (fetchImpl: typeof fetch) => {
      vi.stubGlobal('fetch', fetchImpl);
      return render(
        <AuthProvider initialState={{isAuthenticated: true, accessToken: 'tok-check', userDisplayName: 'Asha'}}>
          <MemoryRouter initialEntries={['/welcome']}>
            <Routes>
              <Route path="/login" element={<div>Login Screen</div>} />
              <Route element={<ProtectedRoute />}>
                <Route path="/welcome" element={<div>Protected Content</div>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AuthProvider>,
      );
    };

    // 200 OK -> renders outlet
    const okView = renderGuard(vi.fn().mockResolvedValue(createJsonResponse({user_id: 1})));
    await waitFor(() => {
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
    okView.unmount();

    // 401 Unauthorized -> clears session and redirects to /login
    const unauthorizedView = renderGuard(
      vi.fn().mockResolvedValue(createJsonResponse({detail: 'Expired'}, 401)),
    );
    await waitFor(() => {
      expect(screen.getByText('Login Screen')).toBeInTheDocument();
    });
    unauthorizedView.unmount();

    // 403 Forbidden -> renders distinct Access Denied screen
    renderGuard(vi.fn().mockResolvedValue(createJsonResponse({detail: 'Not permitted'}, 403)));
    await waitFor(() => {
      expect(screen.getByText(/You do not have permission to view this page/i)).toBeInTheDocument();
    });
  });

  it('keeps useInvestigation safe with default context values when queried without actions', () => {
    function Reader() {
      const ctx = useInvestigation();
      return <span>{ctx.activeInvestigationId ?? 'idle'}</span>;
    }
    render(<Reader />);
    expect(screen.getByText('idle')).toBeInTheDocument();
  });
});
