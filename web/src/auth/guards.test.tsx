import { cleanup, render, screen } from '@testing-library/react';
import type { Session } from '@supabase/supabase-js';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AuthContext, type AuthContextValue } from './AuthProvider';
import { RequireAdmin, RequireAuth } from './guards';

function authValue(overrides: Partial<AuthContextValue>): AuthContextValue {
  return {
	session: null,
	profile: null,
	isAdmin: false,
	loading: false,
	passwordRecovery: false,
	refreshProfile: async () => undefined,
	signOut: async () => undefined,
	...overrides,
  };
}

const session = { user: { id: 'user-1' } } as Session;

function renderAt(value: AuthContextValue, element: ReactNode) {
  return render(
	<AuthContext.Provider value={value}>
	  <MemoryRouter initialEntries={['/admin?tab=1']}>
		<Routes>
		  <Route path="/admin" element={element} />
		  <Route path="/entrar" element={<p>login page</p>} />
		</Routes>
	  </MemoryRouter>
	</AuthContext.Provider>,
  );
}

afterEach(cleanup);

describe('RequireAdmin', () => {
  it('renders the content for admins', () => {
	renderAt(authValue({ session, isAdmin: true }), <RequireAdmin>admin content</RequireAdmin>);
	expect(screen.getByText('admin content')).toBeTruthy();
  });

  it('blocks signed-in users that are not admins', () => {
	renderAt(authValue({ session }), <RequireAdmin>admin content</RequireAdmin>);
	expect(screen.queryByText('admin content')).toBeNull();
	expect(screen.getByRole('alert').textContent).toContain('exclusiva para administradores');
  });

  it('redirects anonymous visitors to the login page', () => {
	renderAt(authValue({}), <RequireAdmin>admin content</RequireAdmin>);
	expect(screen.queryByText('admin content')).toBeNull();
	expect(screen.getByText(/login page/)).toBeTruthy();
  });

  it('waits while the profile is loading', () => {
	renderAt(authValue({ session, loading: true }), <RequireAdmin>admin content</RequireAdmin>);
	expect(screen.queryByText('admin content')).toBeNull();
	expect(screen.getByRole('status')).toBeTruthy();
  });
});

describe('RequireAuth', () => {
  it('renders the content for signed-in users', () => {
	renderAt(authValue({ session }), <RequireAuth>account content</RequireAuth>);
	expect(screen.getByText('account content')).toBeTruthy();
  });

  it('redirects anonymous visitors to the login page', () => {
	renderAt(authValue({}), <RequireAuth>account content</RequireAuth>);
	expect(screen.getByText(/login page/)).toBeTruthy();
  });
});
