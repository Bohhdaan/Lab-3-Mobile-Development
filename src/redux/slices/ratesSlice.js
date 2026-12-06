import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getLatestRates } from '../../api/exchangeRates';

export const fetchExchangeRates = createAsyncThunk(
  'rates/fetchExchangeRates',
  async (baseCurrency, { rejectWithValue }) => {
    try {
      return await getLatestRates(baseCurrency);
    } catch (error) {
      return rejectWithValue(error.message || 'Could not load exchange rates');
    }
  },
);

const ratesSlice = createSlice({
  name: 'rates',
  initialState: {
    base: null,
    rates: {},
    lastUpdate: null,
    nextUpdate: null,
    fetchedAt: null,
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchExchangeRates.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchExchangeRates.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.base = action.payload.base;
        state.rates = action.payload.rates;
        state.lastUpdate = action.payload.lastUpdate;
        state.nextUpdate = action.payload.nextUpdate;
        state.fetchedAt = new Date().toISOString();
      })
      .addCase(fetchExchangeRates.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      });
  },
});

export default ratesSlice.reducer;
