import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { fetchZones, fetchZoneById, fetchSummary, fetchComparison, seedData } from '../services/api';
import { useAuth } from './AuthContext';

const AppContext = createContext();

const initialState = {
  zones: [],
  selectedZone: null,
  selectedZoneDetail: null,
  summary: null,
  comparison: [],
  activeTab: 'dashboard',       // dashboard | analytics
  detailTab: 'overview',        //  overview | market | projects | forecast
  filters: { category: '', minScore: 0, maxScore: 100, search: '' },
  loading: false,
  seeding: false,
  error: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ZONES':
      return { ...state, zones: action.payload, loading: false };
    case 'SET_SELECTED_ZONE':
      return { ...state, selectedZone: action.payload };
    case 'SET_ZONE_DETAIL':
      return { ...state, selectedZoneDetail: action.payload };
    case 'SET_SUMMARY':
      return { ...state, summary: action.payload };
    case 'SET_COMPARISON':
      return { ...state, comparison: action.payload };
    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload };
    case 'SET_DETAIL_TAB':
      return { ...state, detailTab: action.payload };
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_SEEDING':
      return { ...state, seeding: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'CLOSE_DETAIL':
      return { ...state, selectedZone: null, selectedZoneDetail: null, detailTab: 'overview' };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { isAuthenticated } = useAuth();

  /* ── Load initial data ────────────────────────────── */
  const loadData = useCallback(async () => {
    if (!isAuthenticated) return;
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const [zonesRes, summaryRes, compRes] = await Promise.all([
        fetchZones(state.filters),
        fetchSummary(),
        fetchComparison(),
      ]);
      dispatch({ type: 'SET_ZONES',      payload: zonesRes.data.data  || [] });
      dispatch({ type: 'SET_SUMMARY',    payload: summaryRes.data.data });
      dispatch({ type: 'SET_COMPARISON', payload: compRes.data.data    || [] });
    } catch (err) {
      if (err.response?.status === 401) {
        // Auth will handle this
        return;
      }
      if (err.response?.status === 500 || err.code === 'ERR_NETWORK') {
        dispatch({ type: 'SET_ERROR', payload: 'Cannot reach backend. Is the server running?' });
      } else {
        dispatch({ type: 'SET_ERROR', payload: err.message });
      }
      dispatch({ type: 'SET_ZONES', payload: [] });
    }
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    } else {
      dispatch({ type: 'RESET' });
    }
  }, [isAuthenticated, loadData]);

  /* ── Select zone → fetch full detail ──────────────── */
  const selectZone = useCallback(async (zone) => {
    if (!zone) {
      dispatch({ type: 'CLOSE_DETAIL' });
      return;
    }
    dispatch({ type: 'SET_SELECTED_ZONE', payload: zone });
    try {
      const res = await fetchZoneById(zone._id);
      dispatch({ type: 'SET_ZONE_DETAIL', payload: res.data.data });
    } catch {
      dispatch({ type: 'SET_ZONE_DETAIL', payload: zone });
    }
  }, []);

  /* ── Seed sample data ─────────────────────────────── */
  const runSeed = useCallback(async () => {
    dispatch({ type: 'SET_SEEDING', payload: true });
    try {
      await seedData();
      await loadData();
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to seed data: ' + err.message });
    } finally {
      dispatch({ type: 'SET_SEEDING', payload: false });
    }
  }, [loadData]);

  /* ── Filter zones (client-side from loaded data) ─── */
  const applyFilters = useCallback(async (newFilters) => {
    dispatch({ type: 'SET_FILTERS', payload: newFilters });
    try {
      const params = { ...state.filters, ...newFilters };
      // strip empty values
      Object.keys(params).forEach(k => { if (!params[k] && params[k] !== 0) delete params[k]; });
      const res = await fetchZones(params);
      dispatch({ type: 'SET_ZONES', payload: res.data.data || [] });
    } catch {
      // keep existing
    }
  }, [state.filters]);

  const value = {
    ...state,
    dispatch,
    selectZone,
    runSeed,
    loadData,
    applyFilters,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
