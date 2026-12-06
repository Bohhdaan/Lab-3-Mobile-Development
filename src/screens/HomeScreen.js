import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import Card from '../components/Card';
import Avatar from '../components/Avatar';
import MonthSelector from '../components/MonthSelector';
import SectionHeader from '../components/SectionHeader';
import ProgressBar, { getStatusColor } from '../components/ProgressBar';
import TransactionItem from '../components/TransactionItem';
import CategoryBreakdown from '../components/CategoryBreakdown';
import EmptyState from '../components/EmptyState';
import LineChart from '../components/charts/LineChart';
import useMoney from '../hooks/useMoney';
import {
  selectBalance,
  selectBudgetOverview,
  selectCurrency,
  selectMonthCategorySpending,
  selectMonthTotals,
  selectMonthTransactions,
  selectSelectedMonth,
  selectSettings,
} from '../redux/selectors';
import { setSelectedMonth } from '../redux/slices/uiSlice';
import { currentMonthKey, getMonthRange, todayKey } from '../utils/dates';
import { dailyExpenses } from '../utils/stats';
import { formatPercent } from '../utils/format';
import { colors, radius, spacing, typography } from '../theme';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

const STATUS_TEXT = { ok: 'On track', warning: 'Near limit', exceeded: 'Over budget' };

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const money = useMoney();
  const currency = useSelector(selectCurrency);
  const { userName, showBudgetWarnings } = useSelector(selectSettings);
  const selectedMonth = useSelector(selectSelectedMonth);
  const balance = useSelector(selectBalance);
  const totals = useSelector(selectMonthTotals);
  const budget = useSelector(selectBudgetOverview);
  const categorySpending = useSelector(selectMonthCategorySpending);
  const monthTransactions = useSelector(selectMonthTransactions);

  const chart = useMemo(() => {
    const { start, days } = getMonthRange(selectedMonth);
    const isCurrent = selectedMonth === currentMonthKey();
    const visibleDays = isCurrent ? Number(todayKey().slice(8)) : days;
    const values = dailyExpenses(monthTransactions, start, visibleDays).reduce((acc, day) => {
      acc.push((acc[acc.length - 1] || 0) + day.value);
      return acc;
    }, []);
    const labelDays = [1, 8, 15, 22, days];
    return { values, labels: labelDays.map(String) };
  }, [monthTransactions, selectedMonth]);

  const recent = monthTransactions.slice(0, 5);
  const budgetColor = showBudgetWarnings ? getStatusColor(budget.status) : colors.primary;
  const openTransaction = (transaction) =>
    navigation.navigate('TransactionDetails', { transactionId: transaction.id });

  return (
    <View style={styles.flex}>
      <ScreenContainer>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.navigate('Profile')}>
            <Avatar name={userName} />
          </Pressable>
          <View style={styles.greeting}>
            <Text style={typography.caption}>{getGreeting()},</Text>
            <Text style={typography.h2}>{userName.split(' ')[0]}</Text>
          </View>
          <Pressable style={styles.iconButton} onPress={() => navigation.navigate('Settings')} hitSlop={6}>
            <Ionicons name="settings-outline" size={20} color={colors.text} />
          </Pressable>
        </View>

        <MonthSelector value={selectedMonth} onChange={(month) => dispatch(setSelectedMonth(month))} />

        <Card variant="highlight">
          <Text style={typography.caption}>Total balance</Text>
          <Text style={[typography.hero, styles.balance]} numberOfLines={1} adjustsFontSizeToFit>
            {money(balance)}
          </Text>
          <View style={styles.flowRow}>
            <View style={styles.flowItem}>
              <View style={[styles.flowIcon, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="arrow-down" size={16} color={colors.income} />
              </View>
              <View>
                <Text style={typography.small}>INCOME</Text>
                <Text style={styles.flowValue}>{money(totals.income)}</Text>
              </View>
            </View>
            <View style={styles.flowDivider} />
            <View style={styles.flowItem}>
              <View style={[styles.flowIcon, { backgroundColor: colors.expenseSoft }]}>
                <Ionicons name="arrow-up" size={16} color={colors.expense} />
              </View>
              <View>
                <Text style={typography.small}>EXPENSES</Text>
                <Text style={styles.flowValue}>{money(totals.expense)}</Text>
              </View>
            </View>
          </View>
        </Card>

        <Card onPress={() => navigation.navigate('Budgets')}>
          <View style={styles.budgetTop}>
            <View>
              <Text style={typography.caption}>Monthly budget</Text>
              <Text style={styles.budgetValue}>
                {money(budget.spent)}
                <Text style={styles.budgetLimit}> / {money(budget.budget)}</Text>
              </Text>
            </View>
            <View style={[styles.statusPill, { backgroundColor: `${budgetColor}22` }]}>
              <Text style={[styles.statusText, { color: budgetColor }]}>
                {showBudgetWarnings ? STATUS_TEXT[budget.status] : formatPercent(budget.ratio)}
              </Text>
            </View>
          </View>
          <ProgressBar ratio={budget.ratio} color={budgetColor} height={10} />
          <View style={styles.budgetBottom}>
            <Text style={typography.caption}>{formatPercent(budget.ratio)} used</Text>
            <Text style={[typography.caption, budget.remaining < 0 && { color: colors.expense }]}>
              {budget.remaining >= 0
                ? `${money(budget.remaining)} remaining`
                : `${money(-budget.remaining)} over`}
            </Text>
          </View>
        </Card>

        <Card>
          <SectionHeader title="Spending overview" />
          <Text style={typography.caption}>Cumulative spending this month vs budget</Text>
          <View style={styles.chart}>
            <LineChart values={chart.values} limit={budget.budget} labels={chart.labels} />
          </View>
        </Card>

        <Card>
          <SectionHeader
            title="Spending by category"
            actionLabel="See all"
            onAction={() => navigation.navigate('Statistics')}
          />
          {categorySpending.length ? (
            <CategoryBreakdown
              items={categorySpending}
              currency={currency}
              limit={4}
              onSelect={(categoryId) => navigation.navigate('CategoryDetails', { categoryId })}
            />
          ) : (
            <EmptyState icon="pie-chart-outline" title="No expenses yet" message="Expenses for this month will appear here." />
          )}
        </Card>

        <Card>
          <SectionHeader
            title="Recent transactions"
            actionLabel="See all"
            onAction={() => navigation.navigate('Transactions')}
          />
          {recent.length ? (
            recent.map((transaction) => (
              <TransactionItem
                key={transaction.id}
                transaction={transaction}
                currency={currency}
                onPress={openTransaction}
              />
            ))
          ) : (
            <EmptyState title="No transactions" message="Tap the + button to add your first transaction." />
          )}
        </Card>
      </ScreenContainer>

      <Pressable
        style={({ pressed }) => [styles.fab, pressed && { transform: [{ scale: 0.95 }] }]}
        onPress={() => navigation.navigate('AddTransaction')}
        accessibilityLabel="Add transaction"
      >
        <Ionicons name="add" size={30} color={colors.background} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: spacing.md },
  greeting: { flex: 1 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balance: { marginTop: spacing.xs, marginBottom: spacing.lg },
  flowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 14, 26, 0.45)',
    borderRadius: radius.md,
    padding: spacing.md,
  },
  flowItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flowIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  flowValue: { color: colors.text, fontSize: 16, fontWeight: '700', marginTop: 2 },
  flowDivider: { width: 1, height: 32, backgroundColor: colors.border, marginHorizontal: spacing.sm },
  budgetTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md },
  budgetValue: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 4 },
  budgetLimit: { color: colors.textMuted, fontSize: 15, fontWeight: '600' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.round },
  statusText: { fontSize: 12, fontWeight: '700' },
  budgetBottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  chart: { marginTop: spacing.md },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
