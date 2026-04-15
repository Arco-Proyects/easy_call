import { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import api from '../lib/api';

const KioskContext = createContext(null);

const SCREENS = ['welcome', 'identify', 'identify-dni', 'service', 'condition', 'confirm', 'success', 'error'];

const initialState = {
  screen: 'welcome',
  language: 'es',
  branchId: null,
  config: null,    // { branchName, tenant, kiosk }
  services: [],
  conditions: [],
  // Flow data
  documentId: '',
  selectedService: null,
  selectedConditions: [],
  // Result
  ticketResult: null,
  errorMsg: null,
  loading: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'INIT': return { ...state, branchId: action.branchId };
    case 'SET_CONFIG': return { ...state, config: action.config, services: action.services, conditions: action.conditions, language: action.config.kiosk?.defaultLanguage || 'es', loading: false };
    case 'SET_LOADING': return { ...state, loading: action.loading };
    case 'SET_SCREEN': return { ...state, screen: action.screen };
    case 'SET_LANGUAGE': return { ...state, language: action.language };
    case 'SET_DOCUMENT': return { ...state, documentId: action.documentId };
    case 'SET_SERVICE': return { ...state, selectedService: action.service };
    case 'TOGGLE_CONDITION': {
      const id = action.conditionId;
      const has = state.selectedConditions.includes(id);
      return { ...state, selectedConditions: has ? state.selectedConditions.filter((c) => c !== id) : [...state.selectedConditions, id] };
    }
    case 'SET_CONDITIONS': return { ...state, selectedConditions: action.conditions };
    case 'SET_TICKET_RESULT': return { ...state, ticketResult: action.result, screen: 'success' };
    case 'SET_ERROR': return { ...state, errorMsg: action.message, screen: 'error', loading: false };
    case 'RESET': return { ...initialState, branchId: state.branchId, config: state.config, services: state.services, conditions: state.conditions, language: state.language };
    default: return state;
  }
}

export function KioskProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const resetTimer = useRef(null);

  // Get branchId from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const branchId = params.get('branchId') || 'branch-central';
    dispatch({ type: 'INIT', branchId });

    dispatch({ type: 'SET_LOADING', loading: true });
    Promise.all([
      api.get(`/kiosk/config?branchId=${branchId}`),
      api.get(`/kiosk/services?branchId=${branchId}`),
      api.get(`/kiosk/special-conditions?branchId=${branchId}`),
    ])
      .then(([cfg, svc, cond]) => {
        dispatch({ type: 'SET_CONFIG', config: cfg.data, services: svc.data, conditions: cond.data });
      })
      .catch(() => dispatch({ type: 'SET_ERROR', message: 'No se pudo cargar la configuración. Pedile ayuda al personal.' }));
  }, []);

  // Auto-reset idle timer — restarted on every screen change
  useEffect(() => {
    if (state.screen === 'welcome' || state.screen === 'success' || state.screen === 'error') return;
    const secs = state.config?.kiosk?.autoResetSeconds || 60;
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => dispatch({ type: 'RESET' }), secs * 1000);
    return () => clearTimeout(resetTimer.current);
  }, [state.screen, state.config]);

  function resetIdle() {
    const secs = state.config?.kiosk?.autoResetSeconds || 60;
    if (resetTimer.current) clearTimeout(resetTimer.current);
    if (state.screen !== 'welcome' && state.screen !== 'success' && state.screen !== 'error') {
      resetTimer.current = setTimeout(() => dispatch({ type: 'RESET' }), secs * 1000);
    }
  }

  function t(key) {
    const texts = state.config?.kiosk?.texts || {};
    const langTexts = texts[state.language] || texts['es'] || {};
    return langTexts[key] || key;
  }

  const navigate = (screen) => { resetIdle(); dispatch({ type: 'SET_SCREEN', screen }); };
  const reset = () => { if (resetTimer.current) clearTimeout(resetTimer.current); dispatch({ type: 'RESET' }); };

  async function submitTicket() {
    dispatch({ type: 'SET_LOADING', loading: true });
    try {
      const { data } = await api.post('/kiosk/tickets', {
        branchId: state.branchId,
        serviceId: state.selectedService.id,
        documentId: state.documentId || undefined,
        specialConditionIds: state.selectedConditions,
      });
      dispatch({ type: 'SET_TICKET_RESULT', result: data });
      // Auto-reset to welcome after 15 seconds
      setTimeout(reset, 15000);
    } catch (err) {
      dispatch({ type: 'SET_ERROR', message: err.response?.data?.error || 'Algo salió mal. Tocá aquí para volver a intentar.' });
    }
  }

  const value = { state, dispatch, t, navigate, reset, submitTicket, resetIdle };
  return <KioskContext.Provider value={value}>{children}</KioskContext.Provider>;
}

export function useKiosk() {
  const ctx = useContext(KioskContext);
  if (!ctx) throw new Error('useKiosk outside provider');
  return ctx;
}
