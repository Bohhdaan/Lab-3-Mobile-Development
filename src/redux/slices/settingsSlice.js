import { createSlice } from '@reduxjs/toolkit';
import { hydrateState, resetDemoData } from '../actions';

const createInitialState = () => ({
  userName: 'Alex Morgan',
  currency: 'USD',
  notifications: {
    budgetAlerts: true,
    weeklySummary: true,
    dailyReminder: false,
  },
  showBudgetWarnings: true,
});

const settingsSlice = createSlice({
  name: 'settings',
  initialState: createInitialState(),
  reducers: {
    setCurrency(state, action) {
      state.currency = action.payload;
    },
    setUserName(state, action) {
      state.userName = action.payload.trim() || state.userName;
    },
    toggleNotification(state, action) {
      state.notifications[action.payload] = !state.notifications[action.payload];
    },
    toggleBudgetWarnings(state) {
      state.showBudgetWarnings = !state.showBudgetWarnings;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(resetDemoData, () => createInitialState())
      .addCase(hydrateState, (state, action) => {
        const saved = action.payload?.settings;
        if (!saved) return state;
        return {
          ...state,
          ...saved,
          notifications: { ...state.notifications, ...saved.notifications },
        };
      });
  },
});

export const { setCurrency, setUserName, toggleNotification, toggleBudgetWarnings } = settingsSlice.actions;
export default settingsSlice.reducer;
