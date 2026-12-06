import { createSelector } from '@reduxjs/toolkit';
import { getMonthRange } from '../utils/dates';
import { filterByRange, sortTransactions, spendingByCategory, sumByType } from '../utils/stats';
import { BUDGET_WARNING_RATIO } from '../constants/app';

export const selectTransactions = (state) => state.transactions.items;
export const selectCurrency = (state) => state.settings.currency;
export const selectSettings = (state) => state.settings;
export const selectSelectedMonth = (state) => state.ui.selectedMonth;
export const selectMonthlyBudget = (state) => state.budget.monthlyBudget;
export const selectCategoryBudgets = (state) => state.budget.categoryBudgets;
export const selectRates = (state) => state.rates;

export const selectSortedTransactions = createSelector([selectTransactions], sortTransactions);

export const selectTransactionById = (state, id) =>
  state.transactions.items.find((tx) => tx.id === id);

export const selectBalance = createSelector([selectTransactions], (transactions) => {
  const totals = sumByType(transactions);
  return totals.income - totals.expense;
});

export const selectMonthTransactions = createSelector(
  [selectSortedTransactions, selectSelectedMonth],
  (transactions, monthKey) => {
    const { start, end } = getMonthRange(monthKey);
    return filterByRange(transactions, start, end);
  },
);

export const selectMonthTotals = createSelector([selectMonthTransactions], sumByType);

export const selectMonthCategorySpending = createSelector([selectMonthTransactions], (transactions) =>
  spendingByCategory(transactions),
);

export const selectBudgetOverview = createSelector(
  [selectMonthTotals, selectMonthlyBudget],
  (totals, budget) => {
    const spent = totals.expense;
    const ratio = budget > 0 ? spent / budget : 0;
    let status = 'ok';
    if (ratio > 1) status = 'exceeded';
    else if (ratio >= BUDGET_WARNING_RATIO) status = 'warning';
    return { budget, spent, remaining: budget - spent, ratio, status };
  },
);

export const selectCategoryBudgetStatus = createSelector(
  [selectMonthCategorySpending, selectCategoryBudgets],
  (spending, budgets) => {
    const spentById = Object.fromEntries(spending.map((item) => [item.categoryId, item.amount]));
    const ids = new Set([...Object.keys(budgets), ...Object.keys(spentById)]);
    return [...ids]
      .map((categoryId) => {
        const limit = budgets[categoryId] || 0;
        const spent = spentById[categoryId] || 0;
        const ratio = limit > 0 ? spent / limit : 0;
        let status = 'ok';
        if (limit === 0) status = 'unset';
        else if (ratio > 1) status = 'exceeded';
        else if (ratio >= BUDGET_WARNING_RATIO) status = 'warning';
        return { categoryId, limit, spent, ratio, status, remaining: limit - spent };
      })
      .sort((a, b) => b.spent - a.spent);
  },
);
