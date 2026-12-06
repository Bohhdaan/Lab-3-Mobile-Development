import { createSlice } from '@reduxjs/toolkit';
import { createSampleTransactions } from '../../utils/sampleData';
import { generateId } from '../../utils/format';
import { hydrateState, resetDemoData } from '../actions';

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState: { items: createSampleTransactions() },
  reducers: {
    addTransaction: {
      reducer(state, action) {
        state.items.unshift(action.payload);
      },
      prepare(transaction) {
        return {
          payload: {
            ...transaction,
            id: generateId(),
            createdAt: new Date().toISOString(),
          },
        };
      },
    },
    updateTransaction(state, action) {
      const { id, changes } = action.payload;
      const index = state.items.findIndex((tx) => tx.id === id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...changes, updatedAt: new Date().toISOString() };
      }
    },
    removeTransaction(state, action) {
      state.items = state.items.filter((tx) => tx.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(resetDemoData, (state) => {
        state.items = createSampleTransactions();
      })
      .addCase(hydrateState, (state, action) => {
        if (Array.isArray(action.payload?.transactions?.items)) {
          state.items = action.payload.transactions.items;
        }
      });
  },
});

export const { addTransaction, updateTransaction, removeTransaction } = transactionsSlice.actions;
export default transactionsSlice.reducer;
