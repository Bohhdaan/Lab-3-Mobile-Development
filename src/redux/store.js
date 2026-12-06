import { configureStore } from '@reduxjs/toolkit';
import transactionsReducer from './slices/transactionsSlice';
import budgetReducer from './slices/budgetSlice';
import settingsReducer from './slices/settingsSlice';
import uiReducer from './slices/uiSlice';
import ratesReducer from './slices/ratesSlice';
import { savePersistedState } from './persistence';

export const store = configureStore({
  reducer: {
    transactions: transactionsReducer,
    budget: budgetReducer,
    settings: settingsReducer,
    ui: uiReducer,
    rates: ratesReducer,
  },
});

let saveTimeout = null;
let lastSaved = {};

export function startPersistence() {
  return store.subscribe(() => {
    const { transactions, budget, settings } = store.getState();
    if (
      transactions === lastSaved.transactions &&
      budget === lastSaved.budget &&
      settings === lastSaved.settings
    ) {
      return;
    }
    lastSaved = { transactions, budget, settings };
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => savePersistedState(store.getState()), 400);
  });
}
