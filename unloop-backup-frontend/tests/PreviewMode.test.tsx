import {fireEvent, render, screen, within} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {AuthProvider} from '@/src/context/AuthContext';
import {InvestigationProvider} from '@/src/context/InvestigationContext';
import {LanguageProvider} from '@/src/context/LanguageContext';
import {AppRoutes} from '@/src/routes/AppRoutes';

function renderAt(route: string) {
  return render(
    <LanguageProvider initialLocale="en">
      <AuthProvider>
        <InvestigationProvider>
          <MemoryRouter initialEntries={[route]}>
            <AppRoutes />
          </MemoryRouter>
        </InvestigationProvider>
      </AuthProvider>
    </LanguageProvider>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('UNLOOP Development Preview Mode', () => {
  it('shows Developer Preview button on homepage in dev mode and navigates to /preview/welcome', () => {
    renderAt('/');

    const previewLink = screen.getByRole('link', {name: /Open Developer Preview mode/i});
    expect(previewLink).toHaveAttribute('href', '/preview/welcome');

    fireEvent.click(previewLink);
    expect(screen.getByText('Development Preview — Backend Not Connected.')).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: /Welcome to UNLOOP\./i})).toBeInTheDocument();
    expect(screen.queryByText(/Hello,/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', {name: /Start Investigation/i})).toHaveAttribute(
      'href',
      '/preview/investigation',
    );
  });

  it('allows inspecting scan-first flow, empty report, and fictional sample report inside /preview/* with zero fetch calls', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderAt('/preview/investigation');

    expect(screen.getByText('Development Preview — Backend Not Connected.')).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: 'Start an Investigation'})).toBeInTheDocument();

    // Text fallback lets preview users inspect Phase 2 while Continue Investigation remains disabled.
    fireEvent.click(screen.getByRole('tab', {name: /^Text$/i}));
    fireEvent.change(screen.getByLabelText(/Advertisement or product claim/i), {
      target: {value: 'Limited time offer!'},
    });
    fireEvent.click(screen.getByRole('button', {name: /Scan & Extract/i}));

    expect(screen.getByRole('heading', {name: 'Extracted Information'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /Continue Investigation/i})).toBeDisabled();

    // Return to input and inspect empty report shell.
    fireEvent.click(screen.getByRole('button', {name: /Edit scan input/i}));
    fireEvent.click(screen.getByRole('button', {name: /Inspect Empty Report/i}));
    expect(screen.getByRole('heading', {name: /1\. Product Intelligence/i})).toBeInTheDocument();
    expect(
      screen.getByText(/Evidence source unavailable/i),
    ).toBeInTheDocument();

    // Return to input and lazy-load fictional sample report.
    fireEvent.click(screen.getByRole('button', {name: /Start New Investigation/i}));
    fireEvent.click(screen.getByRole('button', {name: /Preview Fictional Sample Report/i}));

    expect(
      await screen.findByText(/Fictional Sample Report — Preview Only/i),
    ).toBeInTheDocument();
    expect(screen.getByText('68')).toBeInTheDocument();
    expect(screen.getByText('Urgency')).toBeInTheDocument();

    // Navigating sidebar keeps the user in /preview/* with real Evidence Lookup empty state
    const sidebar = screen.getByLabelText('Workspace navigation');
    fireEvent.click(within(sidebar).getByRole('link', {name: 'Evidence Lookup'}));
    expect(screen.getByRole('heading', {name: 'Evidence Lookup'})).toBeInTheDocument();
    expect(screen.getByText('No active investigation yet')).toBeInTheDocument();

    // Psychological Behaviour renders its real empty state in preview
    fireEvent.click(within(sidebar).getByRole('link', {name: 'Psychological Behaviour'}));
    expect(screen.getByRole('heading', {name: 'Psychological Behaviour'})).toBeInTheDocument();
    expect(screen.getByText('No active investigation yet')).toBeInTheDocument();

    // Emotional Appeal renders its real empty state in preview
    fireEvent.click(within(sidebar).getByRole('link', {name: 'Emotional Appeal'}));
    expect(screen.getByRole('heading', {name: 'Emotional Appeal'})).toBeInTheDocument();
    expect(screen.getByText('No active investigation yet')).toBeInTheDocument();

    // Influence Network renders its real empty state in preview
    fireEvent.click(within(sidebar).getByRole('link', {name: 'Influence Network'}));
    expect(screen.getByRole('heading', {name: 'Influence Network'})).toBeInTheDocument();
    expect(screen.getByText('No claim herd batch analysed yet')).toBeInTheDocument();
    expect(screen.getByText('Tracking evidence unavailable')).toBeInTheDocument();

    // Decision Centre renders its real empty state in preview
    fireEvent.click(within(sidebar).getByRole('link', {name: 'Decision Centre'}));
    expect(screen.getByRole('heading', {name: 'Decision Centre'})).toBeInTheDocument();
    expect(screen.getByText('No active investigation yet')).toBeInTheDocument();

    // Other workspace routes remain placeholders
    fireEvent.click(within(sidebar).getByRole('link', {name: 'Influence Diary'}));
    expect(screen.getByRole('heading', {name: 'Influence Diary'})).toBeInTheDocument();
    expect(screen.getByText('/preview/influence-diary')).toBeInTheDocument();
    expect(screen.getByText(/Development Preview — Empty State/i)).toBeInTheDocument();

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('keeps actual /welcome and /app/investigation protected by authentication', () => {
    const first = renderAt('/welcome');
    expect(screen.getByRole('heading', {name: /Welcome back\./i})).toBeInTheDocument();
    first.unmount();

    renderAt('/app/investigation');
    expect(screen.getByRole('heading', {name: /Welcome back\./i})).toBeInTheDocument();
  });

  it('exits preview back to homepage when Logout is clicked without touching auth state', () => {
    renderAt('/preview/investigation');
    fireEvent.click(screen.getByRole('button', {name: 'Logout'}));
    expect(
      screen.getByRole('heading', {name: /Understand the persuasion behind every promotion\./i}),
    ).toBeInTheDocument();
  });
});
