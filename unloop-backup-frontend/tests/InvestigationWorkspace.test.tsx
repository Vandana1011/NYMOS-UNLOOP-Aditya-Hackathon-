import {fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {AuthProvider} from '@/src/context/AuthContext';
import {InvestigationProvider} from '@/src/context/InvestigationContext';
import {LanguageProvider} from '@/src/context/LanguageContext';
import {AppRoutes} from '@/src/routes/AppRoutes';

const EXPECTED_PRIMARY_NAV = [
  'Investigation',
  'Evidence Lookup',
  'Psychological Behaviour',
  'Emotional Appeal',
  'Influence Network',
  'Decision Centre',
  'Influence Diary',
  'My Activity',
  'Saved Reports',
  'Dashboard',
];

const EXPECTED_BOTTOM_NAV = ['Settings', 'Help & Tutorial', 'My Profile'];

function renderWorkspace(route = '/app/investigation') {
  return render(
    <LanguageProvider initialLocale="en">
      <AuthProvider initialState={{isAuthenticated: true, userDisplayName: 'Kavya'}}>
        <InvestigationProvider>
          <MemoryRouter initialEntries={[route]}>
            <AppRoutes />
          </MemoryRouter>
        </InvestigationProvider>
      </AuthProvider>
    </LanguageProvider>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  if (typeof URL.createObjectURL === 'function') {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-preview');
  } else {
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      writable: true,
      value: vi.fn(() => 'blob:mock-preview'),
    });
  }
  if (typeof URL.revokeObjectURL === 'function') {
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
  } else {
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      writable: true,
      value: vi.fn(),
    });
  }
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('UNLOOP Protected Workspace Shell & Investigation Page', () => {
  it('renders desktop sidebar links in exact required order with original emblem and bottom controls', () => {
    renderWorkspace();

    const sidebar = screen.getByLabelText('Workspace navigation');
    const primaryNav = within(sidebar).getByLabelText('Primary workspace sections');
    const primaryLinks = within(primaryNav).getAllByRole('link');
    expect(primaryLinks.map((el) => el.textContent?.trim())).toEqual(EXPECTED_PRIMARY_NAV);

    for (const label of EXPECTED_BOTTOM_NAV) {
      expect(within(sidebar).getByRole('link', {name: label})).toBeInTheDocument();
    }
    expect(within(sidebar).getByRole('button', {name: 'Logout'})).toBeInTheDocument();
  });

  it('navigates to Evidence Lookup and placeholder workspace routes inside AppLayout and switches languages live', () => {
    renderWorkspace();

    fireEvent.click(screen.getByRole('link', {name: 'Evidence Lookup'}));
    expect(screen.getByRole('heading', {name: 'Evidence Lookup'})).toBeInTheDocument();
    expect(screen.getByText('Go beyond the claim. Examine the evidence.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', {name: 'Psychological Behaviour'}));
    expect(screen.getByRole('heading', {name: 'Psychological Behaviour'})).toBeInTheDocument();
    expect(
      screen.getByText('Understand the techniques behind the promotion.'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', {name: 'Emotional Appeal'}));
    expect(screen.getByRole('heading', {name: 'Emotional Appeal'})).toBeInTheDocument();
    expect(screen.getByText('Pause. Reflect. Decide with clarity.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', {name: 'Influence Network'}));
    expect(screen.getByRole('heading', {name: 'Influence Network'})).toBeInTheDocument();
    expect(
      screen.getByText('Discover connections behind repeated advertising claims.'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', {name: 'Decision Centre'}));
    expect(screen.getByRole('heading', {name: 'Decision Centre'})).toBeInTheDocument();
    expect(screen.getByText('Pause. Reflect. Make an informed choice.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', {name: 'Influence Diary'}));
    expect(screen.getByRole('heading', {name: 'Influence Diary'})).toBeInTheDocument();
    expect(screen.getByText('/app/influence-diary')).toBeInTheDocument();

    const langSelect = screen.getByLabelText(/Select language/i);
    fireEvent.change(langSelect, {target: {value: 'te'}});
    expect(screen.getByRole('heading', {name: 'ప్రభావ డైరీ'})).toBeInTheDocument();

    fireEvent.change(langSelect, {target: {value: 'hi'}});
    expect(screen.getByRole('heading', {name: 'प्रभाव डायरी'})).toBeInTheDocument();
  });

  it('toggles desktop sidebar collapse and mobile navigation drawer (Escape closes)', () => {
    renderWorkspace();

    const collapseBtn = screen.getByRole('button', {name: /Collapse sidebar/i});
    fireEvent.click(collapseBtn);
    expect(screen.getByRole('button', {name: /Expand sidebar/i})).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    fireEvent.click(screen.getByRole('button', {name: /Open navigation menu/i}));
    expect(screen.getByRole('dialog', {name: /Mobile workspace navigation/i})).toBeInTheDocument();

    fireEvent.keyDown(window, {key: 'Escape'});
    expect(
      screen.queryByRole('dialog', {name: /Mobile workspace navigation/i}),
    ).not.toBeInTheDocument();
  });

  it('preserves entered values across URL, Screenshot, and Text tabs and validates URL scheme', async () => {
    renderWorkspace();

    expect(screen.getByRole('heading', {name: 'Start an Investigation'})).toBeInTheDocument();
    expect(
      screen.getByText('Look beyond the promotion. Discover the evidence.'),
    ).toBeInTheDocument();

    const urlInput = screen.getByLabelText(/Product or advertisement URL/i);
    fireEvent.change(urlInput, {target: {value: 'javascript:alert(1)'}});
    fireEvent.click(screen.getByRole('button', {name: /Scan & Extract/i}));
    expect(screen.getByRole('alert')).toHaveTextContent(/valid HTTP or HTTPS URL/i);

    fireEvent.change(urlInput, {target: {value: 'https://example.com/ad'}});
    fireEvent.click(screen.getByRole('tab', {name: /^Text$/i}));

    const textArea = screen.getByLabelText(/Advertisement or product claim/i);
    fireEvent.change(textArea, {target: {value: 'Guaranteed 10x glow overnight'}});
    expect(screen.getByText(/29 characters/i)).toBeInTheDocument();

    // Pre-scan product detail fields must remain hidden before Scan & Extract.
    expect(screen.queryByLabelText(/^Product name$/i)).not.toBeInTheDocument();

    // Switch back to URL tab -> URL is preserved.
    fireEvent.click(screen.getByRole('tab', {name: /URL \/ Link/i}));
    expect(screen.getByLabelText(/Product or advertisement URL/i)).toHaveValue(
      'https://example.com/ad',
    );

    // Scanning URL shows honest adapter-not-connected notice + Switch to Text button.
    fireEvent.click(screen.getByRole('button', {name: /Scan & Extract/i}));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/URL extraction adapter not connected/i);
    });
    fireEvent.click(screen.getByRole('button', {name: /Switch to Text mode/i}));

    // Text claim is still preserved.
    expect(screen.getByLabelText(/Advertisement or product claim/i)).toHaveValue(
      'Guaranteed 10x glow overnight',
    );
  });

  it('validates screenshot file type/size, reports adapter unavailable on scan, and shows packaging disclosure', async () => {
    renderWorkspace();

    fireEvent.click(screen.getByRole('tab', {name: /^Screenshot$/i}));
    const screenshotInput = document.getElementById('investigation-screenshot-file') as HTMLInputElement;

    const badFile = new File(['hello'], 'notes.txt', {type: 'text/plain'});
    fireEvent.change(screenshotInput, {target: {files: [badFile]}});
    expect(screen.getByRole('alert')).toHaveTextContent(/Unsupported file type/i);

    const validImage = new File(['pngdata'], 'promo.png', {type: 'image/png'});
    fireEvent.change(screenshotInput, {target: {files: [validImage]}});
    expect(screen.getByText('promo.png')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: /Scan & Extract/i}));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Screenshot OCR adapter not connected/i);
    });

    fireEvent.click(screen.getByRole('button', {name: /^Remove$/i}));
    expect(screen.queryByText('promo.png')).not.toBeInTheDocument();

    // Expand packaging evidence and verify non-authenticity note.
    fireEvent.click(screen.getByRole('button', {name: /Additional product evidence/i}));
    expect(
      screen.getByText(/does not automatically prove product authenticity/i),
    ).toBeInTheDocument();
  });

  it('submits text investigation via POST /investigations/ and stores investigation_id without mocking AI scores', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.unloop.test');

    const fetchMock = vi
      .fn()
      // GET /protected verification
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({'content-type': 'application/json'}),
        json: async () => ({user_id: 3}),
      })
      // POST /investigations/
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        headers: new Headers({'content-type': 'application/json'}),
        json: async () => ({
          investigation_id: 77,
          product_name: 'Glow Serum',
          claim_text: 'Instant repair in 1 hour',
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    const {LanguageProvider: DynamicLang} = await import('@/src/context/LanguageContext');
    const {AuthProvider: DynamicAuth} = await import('@/src/context/AuthContext');
    const {InvestigationProvider: DynamicInv} = await import('@/src/context/InvestigationContext');
    const {AppRoutes: DynamicRoutes} = await import('@/src/routes/AppRoutes');

    render(
      <DynamicLang initialLocale="en">
        <DynamicAuth
          initialState={{isAuthenticated: true, accessToken: 'tok-abc', userDisplayName: 'Kavya'}}
        >
          <DynamicInv>
            <MemoryRouter initialEntries={['/app/investigation']}>
              <DynamicRoutes />
            </MemoryRouter>
          </DynamicInv>
        </DynamicAuth>
      </DynamicLang>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: 'Start an Investigation'})).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', {name: /^Text$/i}));
    fireEvent.change(screen.getByLabelText(/Advertisement or product claim/i), {
      target: {value: 'Instant repair in 1 hour'},
    });
    // Scan first to move to the editable Extracted Information phase.
    fireEvent.click(screen.getByRole('button', {name: /Scan & Extract/i}));

    expect(screen.getByRole('heading', {name: 'Extracted Information'})).toBeInTheDocument();
    expect(screen.getByText(/food products only/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/^Product name$/i), {
      target: {value: 'Glow Serum'},
    });
    fireEvent.click(screen.getByRole('button', {name: /Continue Investigation/i}));

    await waitFor(() => {
      expect(screen.getByText(/Investigation record saved/i)).toBeInTheDocument();
    });
    expect(screen.getAllByText(/#77/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/POST \/intelligence\/analyze/i).length).toBeGreaterThanOrEqual(1);

    const postCall = fetchMock.mock.calls.find(([url]) =>
      String(url).endsWith('/investigations/'),
    ) as [string, RequestInit];
    expect(postCall).toBeDefined();
    expect(JSON.parse(postCall[1].body as string)).toEqual({
      product_name: 'Glow Serum',
      claim_text: 'Instant repair in 1 hour',
    });
  });

  it('logs out cleanly from the sidebar and redirects to /login', () => {
    renderWorkspace();

    const sidebar = screen.getByLabelText('Workspace navigation');
    fireEvent.click(within(sidebar).getByRole('button', {name: 'Logout'}));
    expect(screen.getByRole('heading', {name: /Welcome back\./i})).toBeInTheDocument();
  });
});
