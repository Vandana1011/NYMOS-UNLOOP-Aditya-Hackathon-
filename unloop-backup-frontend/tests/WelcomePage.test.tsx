import {fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {AuthProvider} from '@/src/context/AuthContext';
import {WelcomeExperience} from '@/src/pages/WelcomePage';
import {AppRoutes} from '@/src/routes/AppRoutes';

beforeEach(() => {
  window.sessionStorage.clear();
});

describe('UNLOOP Animated Welcome Page', () => {
  it('redirects unauthenticated users from /welcome to /login', () => {
    render(
      <AuthProvider initialState={{isAuthenticated: false, userDisplayName: null}}>
        <MemoryRouter initialEntries={['/welcome']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(screen.getByRole('heading', {name: /Welcome back\./i})).toBeInTheDocument();
  });

  it('loads the exact original logo asset and renders exact copy with a single CTA', () => {
    render(
      <AuthProvider
        initialState={{
          isAuthenticated: true,
          userDisplayName: 'Priya',
          user: {user_id: 1, username: 'Priya', email: 'priya@example.com'},
        }}
      >
        <MemoryRouter initialEntries={['/welcome']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    const symbol = screen.getByAltText(/UNLOOP symbol featuring a dissolving burgundy infinity loop/i);
    expect(symbol).toHaveAttribute('src', '/assets/images/unloop-symbol.png');

    expect(screen.getByRole('heading', {name: /Welcome to UNLOOP\./i})).toBeInTheDocument();
    expect(screen.getByText(/Hello, Priya/i)).toBeInTheDocument();
    // Must not expose user email address.
    expect(screen.queryByText(/priya@example\.com/i)).not.toBeInTheDocument();

    expect(screen.getByText(/A new perspective begins here\./i)).toBeInTheDocument();
    expect(
      screen.getByText(/Understand the influence\. Examine the evidence\. Make your own decision\./i),
    ).toBeInTheDocument();
    expect(screen.getByText(/We investigate\. We inform\. You decide\./i)).toBeInTheDocument();

    // Exactly one primary action button and no Explore UNLOOP link.
    expect(screen.getByRole('link', {name: /Start Investigation/i})).toHaveAttribute(
      'href',
      '/app/investigation',
    );
    expect(screen.queryByRole('link', {name: /Explore UNLOOP/i})).not.toBeInTheDocument();
  });

  it('supports Skip animation to immediately reveal logo and enable Start Investigation', () => {
    render(
      <MemoryRouter>
        <WelcomeExperience forceReplay />
      </MemoryRouter>,
    );

    const skipButton = screen.getByRole('button', {name: /Skip animation/i});
    fireEvent.click(skipButton);

    expect(screen.queryByRole('button', {name: /Skip animation/i})).not.toBeInTheDocument();
    const action = screen.getByRole('link', {name: /Start Investigation/i});
    expect(action).toHaveAttribute('aria-disabled', 'false');
    expect(action).toHaveAttribute('tabindex', '0');

    const symbol = screen.getByAltText(/UNLOOP symbol featuring a dissolving burgundy infinity loop/i);
    expect(symbol.className).toContain('opacity-100');
  });

  it('shows completed welcome screen immediately when prefers-reduced-motion is enabled', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(
      <MemoryRouter>
        <WelcomeExperience forceReplay />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('button', {name: /Skip animation/i})).not.toBeInTheDocument();
    expect(screen.getByRole('link', {name: /Start Investigation/i})).toHaveAttribute(
      'aria-disabled',
      'false',
    );

    window.matchMedia = originalMatchMedia;
  });

  it('falls back gracefully to the static original logo if image loading fails', () => {
    render(
      <MemoryRouter>
        <WelcomeExperience forceReplay />
      </MemoryRouter>,
    );

    const symbol = screen.getByAltText(/UNLOOP symbol featuring a dissolving burgundy infinity loop/i);
    fireEvent.error(symbol);

    expect(screen.queryByRole('button', {name: /Skip animation/i})).not.toBeInTheDocument();
    expect(screen.getByRole('link', {name: /Start Investigation/i})).toHaveAttribute(
      'aria-disabled',
      'false',
    );
  });

  it('skips replaying the intro on subsequent visits in the same authenticated session', () => {
    window.sessionStorage.setItem('unloop_welcome_intro_played', 'true');

    render(
      <MemoryRouter>
        <WelcomeExperience />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('button', {name: /Skip animation/i})).not.toBeInTheDocument();
    expect(screen.getByRole('link', {name: /Start Investigation/i})).toHaveAttribute(
      'aria-disabled',
      'false',
    );
  });

  it('navigates to /app/investigation when Start Investigation is clicked while authenticated', () => {
    window.sessionStorage.setItem('unloop_welcome_intro_played', 'true');

    render(
      <AuthProvider initialState={{isAuthenticated: true, userDisplayName: 'Priya'}}>
        <MemoryRouter initialEntries={['/welcome']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole('link', {name: /Start Investigation/i}));
    expect(screen.getByRole('heading', {name: /Start an Investigation/i})).toBeInTheDocument();
  });

  it('cleans up without throwing when unmounted mid-animation', () => {
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');
    const {unmount} = render(
      <MemoryRouter>
        <WelcomeExperience forceReplay />
      </MemoryRouter>,
    );

    expect(() => unmount()).not.toThrow();
    cancelSpy.mockRestore();
  });
});
