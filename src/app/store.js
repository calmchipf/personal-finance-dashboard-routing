import { configureStore, createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as api from '../services/reactiveApi.js';
import { filterKey } from './filters.js';
import { can, isRole } from './permissions.js';

function readRole() {
  try {
    const role = sessionStorage.getItem('finance-role');
    return isRole(role) ? role : null;
  } catch {
    return null;
  }
}
function readSettings() {
  try {
    const settings = JSON.parse(localStorage.getItem('finance-settings'));
    if (settings && Number.isSafeInteger(settings.budget) && settings.budget > 0 &&
      ['light', 'dark'].includes(settings.theme)) return settings;
  } catch { /* use defaults */ }
  return { budget: 250000, theme: 'light' };
}

const session = createSlice({
  name: 'session',
  initialState: { role: readRole() },
  reducers: {
    setRole(state, action) {
      state.role = isRole(action.payload) ? action.payload : null;
    }
  }
});

const settings = createSlice({
  name: 'settings',
  initialState: readSettings(),
  reducers: {
    saveSettings(state, action) {
      state.budget = action.payload.budget;
      state.theme = action.payload.theme;
    }
  }
});

const authorize = (getState, permission) => () => {
  if (!can(getState().session.role, permission)) {
    throw new Error('Access denied for this role.');
  }
};

export const fetchTransactions = createAsyncThunk('transactions/search', async (filters, { signal, getState }) => {
  authorize(getState, 'view')();
  return api.searchTransactions(filters, signal);
});
export const fetchTransaction = createAsyncThunk('transactions/detail', async (id, { signal, getState }) => {
  authorize(getState, 'view')();
  return api.getTransaction(id, signal);
});
export const fetchSummary = createAsyncThunk('transactions/summary', async (month, { signal, getState }) => {
  authorize(getState, 'view')();
  return api.getSummary(month, signal);
});
export const fetchReport = createAsyncThunk('transactions/report', async (_, { signal, getState }) => {
  authorize(getState, 'reports')();
  return api.getReport(signal);
});
export const addTransaction = createAsyncThunk('transactions/add', async (row, { signal, getState }) => {
  const check = authorize(getState, 'add');
  check();
  if (!row.title?.trim() || !Number.isSafeInteger(row.amount) || row.amount <= 0 || !row.date ||
      !['expense', 'income'].includes(row.type)) throw new Error('Invalid transaction.');
  return api.addTransaction(row, signal, check);
});
export const removeTransaction = createAsyncThunk('transactions/delete', async (id, { signal, getState }) => {
  const check = authorize(getState, 'delete');
  check();
  return api.deleteTransaction(id, signal, check);
});

// Each independently loaded resource has its own lifecycle and request ID.
const resource = () => ({ status: 'idle', error: '', requestId: null, key: null, data: null });
function track(builder, thunk, field, keyFor = arg => arg ?? null) {
  builder
    .addCase(thunk.pending, (state, action) => {
      const target = state[field];
      target.status = 'loading';
      target.error = '';
      target.requestId = action.meta.requestId;
      target.key = keyFor(action.meta.arg);
    })
    .addCase(thunk.fulfilled, (state, action) => {
      const target = state[field];
      if (target.requestId !== action.meta.requestId) return;
      target.status = 'success';
      target.data = action.payload;
      target.requestId = null;
    })
    .addCase(thunk.rejected, (state, action) => {
      const target = state[field];
      if (target.requestId !== action.meta.requestId) return;
      target.status = action.meta.aborted ? 'idle' : 'error';
      target.error = action.meta.aborted ? '' : action.error.message || 'Request failed.';
      target.requestId = null;
    });
}

const transactionSlice = createSlice({
  name: 'transactions',
  initialState: {
    list: resource(), detail: resource(), summary: resource(), report: resource(),
    mutation: { status: 'idle', error: '', requestId: null },
    revision: 0
  },
  reducers: {},
  extraReducers: builder => {
    track(builder, fetchTransactions, 'list', filterKey);
    track(builder, fetchTransaction, 'detail', String);
    track(builder, fetchSummary, 'summary');
    track(builder, fetchReport, 'report');
    for (const thunk of [addTransaction, removeTransaction]) {
      builder.addCase(thunk.pending, (state, action) => {
        state.mutation = { status: 'loading', error: '', requestId: action.meta.requestId };
      });
      builder.addCase(thunk.fulfilled, (state, action) => {
        state.revision++;
        if (state.mutation.requestId === action.meta.requestId) {
          state.mutation = { status: 'success', error: '', requestId: null };
        }
      });
      builder.addCase(thunk.rejected, (state, action) => {
        if (state.mutation.requestId === action.meta.requestId) {
          state.mutation = { status: 'error', error: action.error.message || 'Request failed.', requestId: null };
        }
      });
    }
  }
});

export const { setRole } = session.actions;
export const { saveSettings } = settings.actions;

export function createAppStore() {
  return configureStore({
    reducer: { session: session.reducer, settings: settings.reducer, transactions: transactionSlice.reducer }
  });
}

export const store = createAppStore();

let priorRole = store.getState().session.role;
let priorSettings = store.getState().settings;
store.subscribe(() => {
  const state = store.getState();
  if (state.session.role !== priorRole) {
    priorRole = state.session.role;
    try {
      if (priorRole) sessionStorage.setItem('finance-role', priorRole);
      else sessionStorage.removeItem('finance-role');
    } catch { /* session remains in memory */ }
  }
  if (state.settings !== priorSettings) {
    priorSettings = state.settings;
    try {
      localStorage.setItem('finance-settings', JSON.stringify(priorSettings));
    } catch { /* settings remain in memory */ }
  }
});
