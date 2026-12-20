import {fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {describe, expect, it, vi} from 'vitest';
import {AuthProvider} from '@/src/context/AuthContext';
import {AppRoutes} from '@/src/routes/AppRoutes';

describe('UNLOOP HomePage and Authentication Flow', () => {
  it('renders the redesigned hero with dominant symbol, wordmark, exact copy, and auth buttons', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    const symbol = screen.getByAltText(/UNLOOP symbol featuring a dissolving burgundy infinity loop/i);
    expect(symbol).toHaveAttribute('src', '/assets/images/unloop-symbol.png');

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Understand the persuasion behind every promotion\./i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText('Think before you click. Understand what influences your decisions.'),
    ).toBeInTheDocument();

    // No public Start Investigation or guest investigation CTAs on homepage
    expect(screen.queryByRole('link', {name: /Start Investigation/i})).not.toBeInTheDocument();
    expect(screen.queryByRole('link', {name: /Start Your Investigation/i})).not.toBeInTheDocument();

    // Hero & navbar Log in / Sign up links
    const loginLinks = screen.getAllByRole('link', {name: /^Log in$/i});
    expect(loginLinks.length).toBeGreaterThanOrEqual(2);
    loginLinks.forEach((link) => expect(link).toHaveAttribute('href', '/login'));

    const signupLinks = screen.getAllByRole('link', {name: /^Sign up$/i});
    expect(signupLinks.length).toBeGreaterThanOrEqual(2);
    signupLinks.forEach((link) => expect(link).toHaveAttribute('href', '/signup'));

    // Final CTA directs to registration (/signup)
    expect(screen.getByRole('link', {name: /Get Started/i})).toHaveAttribute('href', '/signup');

    expect(screen.getByRole('button', {name: /Scroll to Discover More section/i})).toBeInTheDocument();
  });

  it('redirects unauthenticated users from protected routes to /login', () => {
    render(
      <AuthProvider initialState={{isAuthenticated: false, userDisplayName: null}}>
        <MemoryRouter initialEntries={['/app/investigation']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(screen.getByRole('heading', {name: /Welcome back\./i})).toBeInTheDocument();
  });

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

  it('renders WelcomePage actions only when authenticated', () => {
    render(
      <AuthProvider initialState={{isAuthenticated: true, userDisplayName: 'Ananya'}}>
        <MemoryRouter initialEntries={['/welcome']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(screen.getByRole('heading', {name: /Welcome to UNLOOP\./i})).toBeInTheDocument();
    expect(screen.getByText(/Hello, Ananya/i)).toBeInTheDocument();
    expect(screen.getByRole('link', {name: /Start Investigation/i})).toHaveAttribute(
      'href',
      '/app/investigation',
    );
    expect(screen.queryByRole('link', {name: /Explore UNLOOP/i})).not.toBeInTheDocument();
  });

  it('renders the Discover section, all four roadmap stages, disclaimer, and Team NYMOS footer', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(screen.getByRole('heading', {name: /Every ad has a story\./i})).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: /How UNLOOP Works/i})).toBeInTheDocument();

    for (const stageTitle of ['Understand', 'Investigate', 'Connect', 'Decide']) {
      expect(screen.getAllByRole('heading', {name: stageTitle}).length).toBeGreaterThanOrEqual(1);
    }

    expect(screen.getByRole('heading', {name: /See beyond the advertisement\./i})).toBeInTheDocument();
    expect(
      screen.getByText(/UNLOOP is an educational and evidence-assisted investigation platform\./i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Made by Team NYMOS/i)).toBeInTheDocument();
    expect(screen.getByText(/Aditya Degree Women’s College/i)).toBeInTheDocument();
    expect(screen.getByText(/© 2026 UNLOOP\. All rights reserved\./i)).toBeInTheDocument();
  });

  it('opens and closes the Privacy Policy dialog from the footer', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole('button', {name: /Privacy Policy/i}));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: /Close Privacy Policy/i}));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('scrolls to Discover More when the Discover indicator is clicked', () => {
    const scrollSpy = vi.spyOn(Element.prototype, 'scrollIntoView');

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole('button', {name: /Scroll to Discover More section/i}));
    expect(scrollSpy).toHaveBeenCalled();
    scrollSpy.mockRestore();
  });
});
