import { addDays, addMonths, getMonthRange } from './dates';

export function filterByRange(transactions, start, end) {
  return transactions.filter((tx) => tx.date >= start && tx.date <= end);
}

export function sumByType(transactions) {
  return transactions.reduce(
    (totals, tx) => {
      totals[tx.type] += tx.amount;
      return totals;
    },
    { income: 0, expense: 0 },
  );
}

export function spendingByCategory(transactions, type = 'expense') {
  const totals = {};
  let overall = 0;
  transactions.forEach((tx) => {
    if (tx.type !== type) return;
    if (!totals[tx.category]) totals[tx.category] = { categoryId: tx.category, amount: 0, count: 0 };
    totals[tx.category].amount += tx.amount;
    totals[tx.category].count += 1;
    overall += tx.amount;
  });
  return Object.values(totals)
    .map((item) => ({ ...item, share: overall > 0 ? item.amount / overall : 0 }))
    .sort((a, b) => b.amount - a.amount);
}

export function dailyExpenses(transactions, start, days) {
  const result = [];
  for (let index = 0; index < days; index += 1) {
    const dateKey = addDays(start, index);
    const total = transactions
      .filter((tx) => tx.type === 'expense' && tx.date === dateKey)
      .reduce((sum, tx) => sum + tx.amount, 0);
    result.push({ dateKey, value: total });
  }
  return result;
}

export function monthlyTotals(transactions, lastMonthKey, count) {
  const result = [];
  for (let index = count - 1; index >= 0; index -= 1) {
    const monthKey = addMonths(lastMonthKey, -index);
    const { start, end } = getMonthRange(monthKey);
    const totals = sumByType(filterByRange(transactions, start, end));
    result.push({ monthKey, ...totals });
  }
  return result;
}

export function groupByDate(transactions) {
  const groups = [];
  const indexByDate = {};
  transactions.forEach((tx) => {
    if (indexByDate[tx.date] === undefined) {
      indexByDate[tx.date] = groups.length;
      groups.push({ date: tx.date, data: [], total: 0 });
    }
    const group = groups[indexByDate[tx.date]];
    group.data.push(tx);
    group.total += tx.type === 'income' ? tx.amount : -tx.amount;
  });
  return groups;
}

export function percentChange(current, previous) {
  if (previous === 0) return current === 0 ? 0 : null;
  return (current - previous) / previous;
}

export function sortTransactions(transactions) {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.createdAt < b.createdAt ? 1 : -1;
  });
}
