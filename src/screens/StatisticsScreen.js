import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import ScreenHeader from '../components/ScreenHeader';
import SegmentedControl from '../components/SegmentedControl';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import CategoryBreakdown from '../components/CategoryBreakdown';
import CategoryIcon from '../components/CategoryIcon';
import EmptyState from '../components/EmptyState';
import DonutChart from '../components/charts/DonutChart';
import BarChart from '../components/charts/BarChart';
import GroupedBarChart from '../components/charts/GroupedBarChart';
import useMoney from '../hooks/useMoney';
import { selectCurrency, selectTransactions } from '../redux/selectors';
import { getCategory } from '../constants/categories';
import { currentMonthKey, formatMonthLabel, getPeriodRange, todayKey, weekdayShort } from '../utils/dates';
import { dailyExpenses, filterByRange, monthlyTotals, percentChange, spendingByCategory, sumByType } from '../utils/stats';
import { formatPercent } from '../utils/format';
import { colors, spacing, typography } from '../theme';

const PERIOD_OPTIONS = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

const PREVIOUS_LABEL = { week: 'last week', month: 'last month', year: 'last year' };

export default function StatisticsScreen({ navigation }) {
  const transactions = useSelector(selectTransactions);
  const currency = useSelector(selectCurrency);
  const money = useMoney();
  const [period, setPeriod] = useState('month');

  const stats = useMemo(() => {
    const range = getPeriodRange(period, 0);
    const previousRange = getPeriodRange(period, -1);
    const current = filterByRange(transactions, range.start, range.end);
    const previous = filterByRange(transactions, previousRange.start, previousRange.end);
    const totals = sumByType(current);
    const previousTotals = sumByType(previous);
    return {
      range,
      totals,
      previousExpense: previousTotals.expense,
      change: percentChange(totals.expense, previousTotals.expense),
      categories: spendingByCategory(current),
    };
  }, [transactions, period]);

  const weekly = useMemo(() => {
    const { start } = getPeriodRange('week', 0);
    const today = todayKey();
    return dailyExpenses(transactions, start, 7).map((day) => ({
      key: day.dateKey,
      label: weekdayShort(day.dateKey),
      value: day.value,
      highlight: day.dateKey === today,
    }));
  }, [transactions]);

  const monthly = useMemo(() => {
    const thisMonth = currentMonthKey();
    return monthlyTotals(transactions, thisMonth, 6).map((item) => ({
      key: item.monthKey,
      label: formatMonthLabel(item.monthKey, true),
      value: item.expense,
      income: item.income,
      expense: item.expense,
      highlight: item.monthKey === thisMonth,
    }));
  }, [transactions]);

  const { totals, change, categories, range } = stats;
  const net = totals.income - totals.expense;
  const savingsRate = totals.income > 0 ? net / totals.income : 0;
  const increased = change !== null && change > 0;
  const topCategories = categories.slice(0, 3);
  const openCategory = (categoryId) => navigation.navigate('CategoryDetails', { categoryId });

  return (
    <ScreenContainer>
      <ScreenHeader title="Statistics" subtitle={range.label} />
      <SegmentedControl options={PERIOD_OPTIONS} value={period} onChange={setPeriod} />

      <Card>
        <Text style={typography.caption}>Total spending</Text>
        <Text style={[typography.hero, styles.total]}>{money(totals.expense)}</Text>
        <View style={styles.changeRow}>
          {change === null ? (
            <Text style={typography.caption}>No spending recorded {PREVIOUS_LABEL[period]}</Text>
          ) : (
            <>
              <View style={[styles.changeBadge, { backgroundColor: increased ? colors.expenseSoft : colors.primarySoft }]}>
                <Ionicons
                  name={increased ? 'trending-up' : 'trending-down'}
                  size={14}
                  color={increased ? colors.expense : colors.income}
                />
                <Text style={[styles.changeText, { color: increased ? colors.expense : colors.income }]}>
                  {formatPercent(Math.abs(change), 1)}
                </Text>
              </View>
              <Text style={typography.caption}>
                {increased ? 'more' : 'less'} than {PREVIOUS_LABEL[period]} ({money(stats.previousExpense)})
              </Text>
            </>
          )}
        </View>
      </Card>

      <Card>
        <SectionHeader title="Spending by category" />
        {categories.length ? (
          <>
            <View style={styles.donutWrap}>
              <DonutChart
                segments={categories.map((item) => ({
                  key: item.categoryId,
                  value: item.amount,
                  color: getCategory(item.categoryId).color,
                }))}
              >
                <Text style={typography.small}>CATEGORIES</Text>
                <Text style={typography.h2}>{categories.length}</Text>
              </DonutChart>
            </View>
            <CategoryBreakdown items={categories} currency={currency} onSelect={openCategory} />
          </>
        ) : (
          <EmptyState icon="pie-chart-outline" title="No expenses" message="Nothing was spent in this period." />
        )}
      </Card>

      {topCategories.length ? (
        <Card>
          <SectionHeader title="Top spending categories" />
          <View style={styles.topRow}>
            {topCategories.map((item, index) => (
              <View key={item.categoryId} style={styles.topItem}>
                <Text style={styles.rank}>#{index + 1}</Text>
                <CategoryIcon categoryId={item.categoryId} size={42} />
                <Text style={typography.caption} numberOfLines={1}>
                  {getCategory(item.categoryId).label}
                </Text>
                <Text style={styles.topAmount} numberOfLines={1} adjustsFontSizeToFit>
                  {money(item.amount, { compact: true })}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      <Card>
        <SectionHeader title="Income vs expenses" />
        <View style={styles.compareRow}>
          <CompareItem label="Income" value={money(totals.income)} color={colors.income} />
          <CompareItem label="Expenses" value={money(totals.expense)} color={colors.secondary} />
          <CompareItem label="Net" value={money(net, { signed: true })} color={net >= 0 ? colors.income : colors.expense} />
        </View>
        <Text style={[typography.caption, styles.savings]}>
          Savings rate for this period: <Text style={styles.bold}>{formatPercent(savingsRate)}</Text>
        </Text>
        <Text style={[typography.small, styles.chartCaption]}>LAST 6 MONTHS</Text>
        <GroupedBarChart data={monthly} />
      </Card>

      <Card>
        <SectionHeader title="Last 7 days" />
        <BarChart data={weekly} formatValue={(value) => money(value)} />
      </Card>

      <Card>
        <SectionHeader title="Monthly spending" />
        <BarChart data={monthly} color={colors.secondary} highlightColor={colors.primary} formatValue={(value) => money(value)} />
      </Card>
    </ScreenContainer>
  );
}

function CompareItem({ label, value, color }) {
  return (
    <View style={styles.compareItem}>
      <View style={[styles.compareDot, { backgroundColor: color }]} />
      <Text style={typography.small}>{label.toUpperCase()}</Text>
      <Text style={styles.compareValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  total: { marginTop: spacing.xs },
  changeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' },
  changeBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  changeText: { fontWeight: '700', fontSize: 13 },
  donutWrap: { alignItems: 'center', marginBottom: spacing.xl },
  topRow: { flexDirection: 'row', gap: spacing.sm },
  topItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceLight,
    borderRadius: 16,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  rank: { color: colors.textMuted, fontSize: 11, fontWeight: '800' },
  topAmount: { color: colors.text, fontWeight: '800', fontSize: 15 },
  compareRow: { flexDirection: 'row', gap: spacing.sm },
  compareItem: { flex: 1, gap: 4 },
  compareDot: { width: 8, height: 8, borderRadius: 4 },
  compareValue: { color: colors.text, fontWeight: '800', fontSize: 16 },
  savings: { marginTop: spacing.md, marginBottom: spacing.lg },
  chartCaption: { marginBottom: spacing.sm },
  bold: { color: colors.text, fontWeight: '700' },
});
