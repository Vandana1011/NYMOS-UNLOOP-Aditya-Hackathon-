import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {AuthProvider} from '@/src/context/AuthContext';
import {AppRoutes} from '@/src/routes/AppRoutes';
import {getApiAccessToken, setApiAccessToken} from '@/src/services/apiClient';
import {
  evaluatePasswordStrength,
  validateSignupPassword,
  validateUsername,
} from '@/src/utils/authValidation';

function renderAt(route: string) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>,
  );
}

afterEach(() => {
  setApiAccessToken(null);
  vi.restoreAllMocks();
});

describe('UNLOOP FastAPI Authentication Contract', () => {
  it('renders the split-screen Login page with disabled Remember Me and Google OAuth', () => {
    renderAt('/login');

    expect(screen.getByRole('heading', {name: /Welcome back\./i})).toBeInTheDocument();
    expect(screen.getByLabelText(/Email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Confirm password/i)).not.toBeInTheDocument();

    const rememberCheckbox = screen.getByLabelText(/Remember me/i);
    expect(rememberCheckbox).toBeDisabled();
    expect(screen.getByText(/Persistent sessions are not yet supported/i)).toBeInTheDocument();

    const googleButton = screen.getByRole('button', {name: /Continue with Google/i});
    expect(googleButton).toBeDisabled();
    expect(
      screen.getByText(/Google authentication is not yet available in the current backend/i),
    ).toBeInTheDocument();
  });

  it('replaces Full Name with Username on Sign Up and validates 3-50 char username and 8-128 char password', () => {
    expect(validateUsername('ab')).toMatch(/at least 3/i);
    expect(validateUsername('a'.repeat(51))).toMatch(/50 characters/i);
    expect(validateUsername('DemoUser')).toBeUndefined();

    expect(validateSignupPassword('short')).toMatch(/at least 8/i);
    expect(validateSignupPassword('a'.repeat(129))).toMatch(/128 characters/i);
    expect(validateSignupPassword('valid-password')).toBeUndefined();

    renderAt('/signup');

    expect(screen.queryByLabelText(/Full name/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Username/i)).toBeInTheDocument();
    expect(screen.getByRole('link', {name: /Terms of Use/i})).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', {name: /Privacy Policy/i})).toHaveAttribute('href', '/privacy');
  });

  it('navigates smoothly between Login and Sign Up while preserving the branding panel', () => {
    renderAt('/login');

    const brandingPanelBefore = screen.getByLabelText('UNLOOP brand presentation');
    fireEvent.click(screen.getByRole('link', {name: /^Sign up$/i}));
    expect(screen.getByRole('heading', {name: /Create your account\./i})).toBeInTheDocument();
    expect(screen.getByLabelText('UNLOOP brand presentation')).toBe(brandingPanelBefore);

    fireEvent.click(screen.getByRole('link', {name: /^Log in$/i}));
    expect(screen.getByRole('heading', {name: /Welcome back\./i})).toBeInTheDocument();
  });

  it('toggles password visibility independently on Sign Up', () => {
    renderAt('/signup');

    const passwordInput = screen.getByLabelText(/^Password$/i);
    const confirmInput = screen.getByLabelText(/^Confirm password$/i);

    fireEvent.click(screen.getByRole('button', {name: /^Show password$/i}));
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(confirmInput).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', {name: /^Show confirm password$/i}));
    expect(confirmInput).toHaveAttribute('type', 'text');
  });

  it('validates password confirmation mismatch and required terms checkbox on Sign Up', () => {
    renderAt('/signup');

    fireEvent.change(screen.getByLabelText(/Username/i), {target: {value: 'DemoUser'}});
    fireEvent.change(screen.getByLabelText(/Email address/i), {target: {value: 'demo@example.com'}});
    fireEvent.change(screen.getByLabelText(/^Password$/i), {target: {value: 'correct horse battery'}});
    fireEvent.change(screen.getByLabelText(/^Confirm password$/i), {target: {value: 'mismatch'}});
    fireEvent.click(screen.getByRole('button', {name: /Create account/i}));

    expect(
      screen.getByText(/Passwords do not match\. Please check and try again\./i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Please agree to the Terms of Use and Privacy Policy to continue\./i),
    ).toBeInTheDocument();
  });

  it('evaluates password strength fairly without forcing special symbols', () => {
    expect(evaluatePasswordStrength('abc').level).toBe('weak');
    expect(evaluatePasswordStrength('password123').level).toBe('weak');
    expect(evaluatePasswordStrength('quiet morning over lavender fields').level).toBe('strong');
  });

  it('reports unavailable backend configuration on Login without clearing inputs or mocking success', async () => {
    renderAt('/login');

    const emailInput = screen.getByLabelText(/Email address/i);
    const passwordInput = screen.getByLabelText(/^Password$/i);

    fireEvent.change(emailInput, {target: {value: 'reader@example.com'}});
    fireEvent.change(passwordInput, {target: {value: 'a-very-safe-passphrase'}});
    fireEvent.click(screen.getByRole('button', {name: /^Log in$/i}));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/not yet connected to the backend/i);
    });

    expect(emailInput).toHaveValue('reader@example.com');
    expect(passwordInput).toHaveValue('a-very-safe-passphrase');
    expect(getApiAccessToken()).toBeNull();
  });

  it('sends strictly { email, username, password } to POST /auth/register and redirects to /login on HTTP 201', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.unloop.test');

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers({'content-type': 'application/json'}),
      json: async () => ({
        user_id: 7,
        email: 'demo@example.com',
        username: 'DemoUser',
        created_at: '2026-12-20T01:00:00Z',
        is_active: true,
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const {AuthProvider: DynamicAuthProvider} = await import('@/src/context/AuthContext');
    const {AppRoutes: DynamicAppRoutes} = await import('@/src/routes/AppRoutes');

    render(
      <DynamicAuthProvider>
        <MemoryRouter initialEntries={['/signup']}>
          <DynamicAppRoutes />
        </MemoryRouter>
      </DynamicAuthProvider>,
    );

    fireEvent.change(screen.getByLabelText(/Username/i), {target: {value: 'DemoUser'}});
    fireEvent.change(screen.getByLabelText(/Email address/i), {target: {value: 'demo@example.com'}});
    fireEvent.change(screen.getByLabelText(/^Password$/i), {target: {value: 'safe-pass-1234'}});
    fireEvent.change(screen.getByLabelText(/^Confirm password$/i), {target: {value: 'safe-pass-1234'}});
    fireEvent.click(screen.getByLabelText(/I agree to the/i));
    fireEvent.click(screen.getByRole('button', {name: /Create account/i}));

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /Welcome back\./i})).toBeInTheDocument();
    });

    expect(screen.getByText(/Account created successfully\. Please log in/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.unloop.test/auth/register');
    expect(JSON.parse(options.body as string)).toEqual({
      email: 'demo@example.com',
      username: 'DemoUser',
      password: 'safe-pass-1234',
    });

    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('shows exact "Invalid email or password." message on HTTP 401 from POST /auth/login', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.unloop.test');

    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      headers: new Headers({'content-type': 'application/json'}),
      json: async () => ({detail: 'Unauthorized'}),
    });
    vi.stubGlobal('fetch', fetchMock);

    const {AuthProvider: DynamicAuthProvider} = await import('@/src/context/AuthContext');
    const {AppRoutes: DynamicAppRoutes} = await import('@/src/routes/AppRoutes');

    render(
      <DynamicAuthProvider>
        <MemoryRouter initialEntries={['/login']}>
          <DynamicAppRoutes />
        </MemoryRouter>
      </DynamicAuthProvider>,
    );

    fireEvent.change(screen.getByLabelText(/Email address/i), {target: {value: 'demo@example.com'}});
    fireEvent.change(screen.getByLabelText(/^Password$/i), {target: {value: 'wrong-password'}});
    fireEvent.click(screen.getByRole('button', {name: /^Log in$/i}));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password.');
    });

    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('shows honest unsupported notices on Forgot Password and Verify Email pages', () => {
    const {unmount} = renderAt('/forgot-password');
    expect(
      screen.getByText(/Password recovery is not yet supported in the current backend/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /Request reset link/i})).toBeDisabled();
    unmount();

    renderAt('/verify-email');
    expect(
      screen.getByText(/Email verification is not yet supported in the current backend/i),
    ).toBeInTheDocument();
  });
});
