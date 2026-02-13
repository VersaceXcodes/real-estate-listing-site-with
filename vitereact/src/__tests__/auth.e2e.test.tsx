import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';

import UV_Login from '../components/views/UV_Login';
import UV_Register from '../components/views/UV_Register';
import { useAppStore } from '@/store/main';

// Wrapper component for Router context
const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <BrowserRouter>{children}</BrowserRouter>
);

describe('Auth E2E Tests (Real API)', () => {
  beforeEach(() => {
    // Clear localStorage to ensure clean state
    localStorage.clear();
    
    // Reset Zustand store to initial unauthenticated state
    useAppStore.setState((state) => ({
      authentication_state: {
        ...state.authentication_state,
        current_user: null,
        user_auth_token: null,
        current_agent: null,
        agent_auth_token: null,
        current_admin: null,
        admin_auth_token: null,
        authentication_status: {
          is_authenticated: false,
          is_agent_authenticated: false,
          is_admin_authenticated: false,
          is_loading: false,
          user_type: 'guest',
        },
        error_message: null,
      },
      user_favorites: {
        saved_properties: [],
        is_loading: false,
        last_updated: null,
      },
      current_workspace: null,
    }));
  });

  describe('User Registration Flow', () => {
    it('successfully registers a new user with unique email', async () => {
      render(<UV_Register />, { wrapper: Wrapper });

      // Generate unique email to avoid collisions
      const uniqueEmail = `testuser${Date.now()}@example.com`;
      const password = 'TestPassword123!';
      const fullName = 'Test User';

      // Find form fields with flexible label matching
      const emailInput = await screen.findByLabelText(/email address|email/i);
      const passwordInput = await screen.findByLabelText(/^password$/i);
      const confirmPasswordInput = await screen.findByLabelText(/confirm password/i);
      const fullNameInput = await screen.findByLabelText(/full name|name/i);
      const termsCheckbox = await screen.findByRole('checkbox', { name: /terms/i });
      const submitButton = await screen.findByRole('button', { name: /sign up|create account|register/i });

      // Ensure inputs are enabled
      await waitFor(() => {
        expect(emailInput).not.toBeDisabled();
        expect(passwordInput).not.toBeDisabled();
        expect(confirmPasswordInput).not.toBeDisabled();
        expect(fullNameInput).not.toBeDisabled();
      });

      const user = userEvent.setup();

      // Fill out registration form
      await user.type(emailInput, uniqueEmail);
      await user.type(fullNameInput, fullName);
      await user.type(passwordInput, password);
      await user.type(confirmPasswordInput, password);
      await user.click(termsCheckbox);

      // Button should be enabled once all fields are filled
      await waitFor(() => expect(submitButton).not.toBeDisabled(), { timeout: 5000 });
      
      await user.click(submitButton);

      // Wait for registration to complete and check store state
      await waitFor(
        () => {
          const state = useAppStore.getState();
          expect(state.authentication_state.authentication_status.is_authenticated).toBe(true);
          expect(state.authentication_state.user_auth_token).toBeTruthy();
          expect(state.authentication_state.current_user).toBeTruthy();
          expect(state.authentication_state.current_user?.email).toBe(uniqueEmail.toLowerCase());
          expect(state.authentication_state.current_user?.full_name).toBe(fullName);
        },
        { timeout: 20000 }
      );
    }, 30000);

    it('shows validation error for invalid email format', async () => {
      render(<UV_Register />, { wrapper: Wrapper });

      const emailInput = await screen.findByLabelText(/email address|email/i);
      const submitButton = await screen.findByRole('button', { name: /sign up|create account|register/i });

      const user = userEvent.setup();
      
      // Type invalid email
      await user.type(emailInput, 'notanemail');
      await user.click(submitButton);

      // Should show validation error
      const errorMessage = await screen.findByText(/valid email/i);
      expect(errorMessage).toBeInTheDocument();
    }, 30000);

    it('shows error when passwords do not match', async () => {
      render(<UV_Register />, { wrapper: Wrapper });

      const passwordInput = await screen.findByLabelText(/^password$/i);
      const confirmPasswordInput = await screen.findByLabelText(/confirm password/i);
      const submitButton = await screen.findByRole('button', { name: /sign up|create account|register/i });

      const user = userEvent.setup();
      
      await user.type(passwordInput, 'Password123!');
      await user.type(confirmPasswordInput, 'DifferentPassword123!');
      await user.click(submitButton);

      // Should show password mismatch error
      const errorMessage = await screen.findByText(/passwords.*match/i);
      expect(errorMessage).toBeInTheDocument();
    }, 30000);
  });

  describe('User Login Flow', () => {
    it('successfully logs in with valid credentials', async () => {
      render(<UV_Login />, { wrapper: Wrapper });

      // Use seeded user from db.sql
      const testEmail = 'john.smith@example.com';
      const testPassword = 'password123';

      const emailInput = await screen.findByLabelText(/email address|email/i);
      const passwordInput = await screen.findByLabelText(/password/i);
      const submitButton = await screen.findByRole('button', { name: /sign in|log in/i });

      // Ensure inputs are enabled
      await waitFor(() => {
        expect(emailInput).not.toBeDisabled();
        expect(passwordInput).not.toBeDisabled();
      });

      const user = userEvent.setup();
      
      await user.type(emailInput, testEmail);
      await user.type(passwordInput, testPassword);

      // Button should enable once both fields are filled
      await waitFor(() => expect(submitButton).not.toBeDisabled());
      
      await user.click(submitButton);

      // Loading indicator appears after submit
      await waitFor(() => expect(screen.getByText(/signing in/i)).toBeInTheDocument(), { timeout: 5000 });

      // Wait for auth to complete and store to reflect authenticated state
      await waitFor(
        () => {
          const state = useAppStore.getState();
          expect(state.authentication_state.authentication_status.is_authenticated).toBe(true);
          expect(state.authentication_state.user_auth_token).toBeTruthy();
          expect(state.authentication_state.current_user).toBeTruthy();
          expect(state.authentication_state.current_user?.email).toBe(testEmail);
        },
        { timeout: 20000 }
      );
    }, 30000);

    it('shows error with invalid credentials', async () => {
      render(<UV_Login />, { wrapper: Wrapper });

      const emailInput = await screen.findByLabelText(/email address|email/i);
      const passwordInput = await screen.findByLabelText(/password/i);
      const submitButton = await screen.findByRole('button', { name: /sign in|log in/i });

      const user = userEvent.setup();
      
      await user.type(emailInput, 'wrong@example.com');
      await user.type(passwordInput, 'wrongpassword');
      
      await waitFor(() => expect(submitButton).not.toBeDisabled());
      await user.click(submitButton);

      // Should show error message
      await waitFor(
        () => {
          const state = useAppStore.getState();
          expect(state.authentication_state.error_message).toBeTruthy();
          expect(state.authentication_state.authentication_status.is_authenticated).toBe(false);
        },
        { timeout: 20000 }
      );

      // Error should be visible in UI
      const errorMessage = await screen.findByText(/invalid.*password|invalid.*credentials|login failed/i);
      expect(errorMessage).toBeInTheDocument();
    }, 30000);
  });

  describe('Logout Flow', () => {
    it('successfully logs out authenticated user', async () => {
      // First, log in
      render(<UV_Login />, { wrapper: Wrapper });

      const testEmail = 'john.smith@example.com';
      const testPassword = 'password123';

      const emailInput = await screen.findByLabelText(/email address|email/i);
      const passwordInput = await screen.findByLabelText(/password/i);
      const submitButton = await screen.findByRole('button', { name: /sign in|log in/i });

      const user = userEvent.setup();
      
      await user.type(emailInput, testEmail);
      await user.type(passwordInput, testPassword);
      
      await waitFor(() => expect(submitButton).not.toBeDisabled());
      await user.click(submitButton);

      // Wait for login to complete
      await waitFor(
        () => {
          const state = useAppStore.getState();
          expect(state.authentication_state.authentication_status.is_authenticated).toBe(true);
        },
        { timeout: 20000 }
      );

      // Now logout
      const logout = useAppStore.getState().logout;
      logout();

      // Verify logged out state
      await waitFor(() => {
        const state = useAppStore.getState();
        expect(state.authentication_state.authentication_status.is_authenticated).toBe(false);
        expect(state.authentication_state.user_auth_token).toBeNull();
        expect(state.authentication_state.current_user).toBeNull();
        expect(state.authentication_state.authentication_status.user_type).toBe('guest');
      });
    }, 30000);
  });

  describe('Complete Auth Flow (Register -> Logout -> Login)', () => {
    it('successfully completes full auth cycle', async () => {
      // STEP 1: Register
      const { unmount: unmountRegister } = render(<UV_Register />, { wrapper: Wrapper });

      const uniqueEmail = `fullcycle${Date.now()}@example.com`;
      const password = 'SecurePass123!';
      const fullName = 'Full Cycle User';

      const regEmailInput = await screen.findByLabelText(/email address|email/i);
      const regPasswordInput = await screen.findByLabelText(/^password$/i);
      const regConfirmPasswordInput = await screen.findByLabelText(/confirm password/i);
      const regFullNameInput = await screen.findByLabelText(/full name|name/i);
      const regTermsCheckbox = await screen.findByRole('checkbox', { name: /terms/i });
      const regSubmitButton = await screen.findByRole('button', { name: /sign up|create account|register/i });

      let user = userEvent.setup();

      await user.type(regEmailInput, uniqueEmail);
      await user.type(regFullNameInput, fullName);
      await user.type(regPasswordInput, password);
      await user.type(regConfirmPasswordInput, password);
      await user.click(regTermsCheckbox);

      await waitFor(() => expect(regSubmitButton).not.toBeDisabled(), { timeout: 5000 });
      await user.click(regSubmitButton);

      // Wait for registration to complete
      await waitFor(
        () => {
          const state = useAppStore.getState();
          expect(state.authentication_state.authentication_status.is_authenticated).toBe(true);
          expect(state.authentication_state.user_auth_token).toBeTruthy();
        },
        { timeout: 20000 }
      );

      // STEP 2: Logout
      unmountRegister();
      const logout = useAppStore.getState().logout;
      logout();

      await waitFor(() => {
        const state = useAppStore.getState();
        expect(state.authentication_state.authentication_status.is_authenticated).toBe(false);
      });

      // STEP 3: Login with same credentials
      render(<UV_Login />, { wrapper: Wrapper });

      const loginEmailInput = await screen.findByLabelText(/email address|email/i);
      const loginPasswordInput = await screen.findByLabelText(/password/i);
      const loginSubmitButton = await screen.findByRole('button', { name: /sign in|log in/i });

      user = userEvent.setup();

      await user.type(loginEmailInput, uniqueEmail);
      await user.type(loginPasswordInput, password);

      await waitFor(() => expect(loginSubmitButton).not.toBeDisabled());
      await user.click(loginSubmitButton);

      // Wait for login to complete
      await waitFor(
        () => {
          const state = useAppStore.getState();
          expect(state.authentication_state.authentication_status.is_authenticated).toBe(true);
          expect(state.authentication_state.user_auth_token).toBeTruthy();
          expect(state.authentication_state.current_user?.email).toBe(uniqueEmail.toLowerCase());
        },
        { timeout: 20000 }
      );
    }, 60000);
  });
});
