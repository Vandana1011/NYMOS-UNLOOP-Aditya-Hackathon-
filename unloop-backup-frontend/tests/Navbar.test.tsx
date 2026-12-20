import {fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {describe, expect, it} from 'vitest';
import {Navbar} from '@/src/components/layout/Navbar';

describe('UNLOOP Navbar', () => {
  it('renders home brand link and desktop navigation controls', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Navbar />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', {name: /UNLOOP Home/i})).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', {name: /Log in/i})).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', {name: /Sign up/i})).toHaveAttribute('href', '/signup');
    expect(screen.getByRole('button', {name: /How It Works/i})).toBeInTheDocument();
  });

  it('toggles the mobile navigation menu accessibly and closes on Escape', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Navbar />
      </MemoryRouter>,
    );

    const toggle = screen.getByRole('button', {name: /Open navigation menu/i});
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggle);
    expect(screen.getByRole('button', {name: /Close navigation menu/i})).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByRole('navigation', {name: /Mobile navigation/i})).toBeInTheDocument();

    fireEvent.keyDown(window, {key: 'Escape'});
    expect(screen.queryByRole('navigation', {name: /Mobile navigation/i})).not.toBeInTheDocument();
  });
});
