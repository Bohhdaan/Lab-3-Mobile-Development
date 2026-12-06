import { createSlice } from '@reduxjs/toolkit';
import { DEFAULT_CATEGORY_BUDGETS, DEFAULT_MONTHLY_BUDGET } from '../../utils/sampleData';
import { hydrateState, resetDemoData } from '../actions';

const createInitialState = () => ({
  monthlyBudget: DEFAULT_MONTHLY_BUDGET,
  categoryBudgets: { ...DEFAULT_CATEGORY_BUDGETS },
});

const budgetSlice = createSlice({
  name: 'budget',
  initialState: createInitialState(),
  reducers: {
    setMonthlyBudget(state, action) {
      state.monthlyBudget = Math.max(0, action.payload);
    },
    setCategoryBudget(state, action) {
      const { categoryId, amount } = action.payload;
      if (amount > 0) {
        state.categoryBudgets[categoryId] = amount;
      } else {
        delete state.categoryBudgets[categoryId];
      }
    },
    setAllBudgets(state, action) {
      state.monthlyBudget = action.payload.monthlyBudget;
      state.categoryBudgets = action.payload.categoryBudgets;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(resetDemoData, () => createInitialState())
      .addCase(hydrateState, (state, action) => {
        const saved = action.payload?.budget;
        if (saved && typeof saved.monthlyBudget === 'number') {
          return { ...state, ...saved };
        }
        return state;
      });
  },
});

export const { setMonthlyBudget, setCategoryBudget, setAllBudgets } = budgetSlice.actions;
export default budgetSlice.reducer;
