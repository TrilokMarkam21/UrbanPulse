import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { login as apiLogin, register as apiRegister, getMe } from '../services/api';

const AuthContext = createContext();

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,  // true until initial token check completes
  error: null,
  authLoading: false, // true during login/register API calls
};

function reducer(state, action) {
  switch (action.type) {
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        authLoading: false,
        error: null,
      };
    case 'AUTH_FAIL':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        authLoading: false,
        error: action.payload,
      };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_AUTH_LOADING':
      return { ...state, authLoading: action.payload, error: null };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'LOGOUT':
      return { ...initialState, loading: false };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  /* ── Check stored token on mount ─────────────────── */
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('urbanpulse_token');
      const storedUser = localStorage.getItem('urbanpulse_user');

      if (!token) {
        dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }

      try {
        // Verify token by calling /auth/me
        const res = await getMe();
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user: res.data.data, token },
        });
      } catch {
        // Token expired or invalid
        localStorage.removeItem('urbanpulse_token');
        localStorage.removeItem('urbanpulse_user');
        dispatch({ type: 'AUTH_FAIL', payload: null });
      }
    };

    checkAuth();
  }, []);

  /* ── Listen for auth:expired events from interceptor ── */
  useEffect(() => {
    const handler = () => dispatch({ type: 'LOGOUT' });
    window.addEventListener('auth:expired', handler);
    return () => window.removeEventListener('auth:expired', handler);
  }, []);

  /* ── Login ───────────────────────────────────────── */
  const login = useCallback(async (email, password) => {
    dispatch({ type: 'SET_AUTH_LOADING', payload: true });
    try {
      const res = await apiLogin({ email, password });
      const { user, token } = res.data.data;

      localStorage.setItem('urbanpulse_token', token);
      localStorage.setItem('urbanpulse_user', JSON.stringify(user));

      dispatch({ type: 'AUTH_SUCCESS', payload: { user, token } });
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      dispatch({ type: 'AUTH_FAIL', payload: msg });
      return { success: false, message: msg };
    }
  }, []);

  /* ── Register ────────────────────────────────────── */
  const signup = useCallback(async (name, email, password) => {
    dispatch({ type: 'SET_AUTH_LOADING', payload: true });
    try {
      const res = await apiRegister({ name, email, password });
      const { user, token } = res.data.data;

      localStorage.setItem('urbanpulse_token', token);
      localStorage.setItem('urbanpulse_user', JSON.stringify(user));

      dispatch({ type: 'AUTH_SUCCESS', payload: { user, token } });
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      dispatch({ type: 'AUTH_FAIL', payload: msg });
      return { success: false, message: msg };
    }
  }, []);

  /* ── Logout ──────────────────────────────────────── */
  const logout = useCallback(() => {
    localStorage.removeItem('urbanpulse_token');
    localStorage.removeItem('urbanpulse_user');
    dispatch({ type: 'LOGOUT' });
  }, []);

  /* ── Clear error ─────────────────────────────────── */
  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const value = {
    ...state,
    login,
    signup,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
