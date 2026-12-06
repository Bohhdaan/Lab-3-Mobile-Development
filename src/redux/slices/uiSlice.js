import { createSlice } from '@reduxjs/toolkit';
import { currentMonthKey } from '../../utils/dates';
import { resetDemoData } from '../actions';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    selectedMonth: currentMonthKey(),
    toast: null,
  },
  reducers: {
    setSelectedMonth(state, action) {
      state.selectedMonth = action.payload;
    },
    showToast: {
      reducer(state, action) {
        state.toast = action.payload;
      },
      prepare(message, variant = 'success') {
        return { payload: { message, variant, id: Date.now() } };
      },
    },
    hideToast(state) {
      state.toast = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(resetDemoData, (state) => {
      state.selectedMonth = currentMonthKey();
    });
  },
});

export const { setSelectedMonth, showToast, hideToast } = uiSlice.actions;
export default uiSlice.reducer;
