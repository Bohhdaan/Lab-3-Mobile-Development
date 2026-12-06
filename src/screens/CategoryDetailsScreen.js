import { useLayoutEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import Card from '../components/Card';
import CategoryIcon from '../components/CategoryIcon';
import SectionHeader from '../components/SectionHeader';
import TransactionItem from '../components/TransactionItem';
import ProgressBar, { getStatusColor } from '../components/ProgressBar';
import PrimaryButton from '../components/PrimaryButton';
import EmptyState from '../components/EmptyState';
import BarChart from '../components/charts/BarChart';
import { selectCategoryBudgets, selectCurrency, selectSelectedMonth, selectSortedTransactions } from '../redux/selectors';
import { INCOME_CATEGORIES, getCategory } from '../constants/categories';
import { BUDGET_WARNING_RATIO } from '../constants/app';
import { formatMonthLabel, getMonthRange } from '../utils/dates';
import { filterByRange, monthlyTotals } from '../utils/stats';
import { formatMoney, formatPercent } from '../utils/format';
import { colors, spacing, typography } from '../theme';

export default function CategoryDetailsScreen({ navigation, route }) {
  const { categoryId } = route.params;
  const category = getCategory(categoryId);
  const isIncome = INCOME_CATEGORIES.some((item) => item.id === categoryId);
  const type = isIncome ? 'income' : 'expense';
  const transactions = useSelector(selectSortedTransactions);
  const selectedMonth = useSelector(selectSelectedMonth);
  const currency = useSelector(selectCurrency);
  const limit = useSelector(selectCategoryBudgets)[categoryId] || 0;

  useLayoutEffect(() => {
    navigation.setOptions({ title: category.label });
  }, [navigation, category.label]);

  const data = useMemo(() => {
    const categoryTransactions = transactions.filter((tx) => tx.category === categoryId && tx.type === type);
    const { start, end } = getMonthRange(selectedMonth);
    const monthItems = filterByRange(categoryTransactions, start, end);
    const monthTotal = monthItems.reduce((sum, tx) => sum + tx.amount, 0);
    const trend = monthlyTotals(categoryTransactions, selectedMonth, 6).map((item) => ({
      key: item.monthKey,
      label: formatMonthLabel(item.monthKey, true),
      value: item[type],
      highlight: item.monthKey === selectedMonth,
    }));
    const average = trend.reduce((sum, item) => sum + item.value, 0) / trend.length;
    return { monthItems, monthTotal, trend, average, allTimeCount: categoryTransactions.length };
  }, [transactions, categoryId, type, selectedMonth]);

  const ratio = limit > 0 ? data.monthTotal / limit : 0;
  let status = 'ok';
  if (ratio > 1) status = 'exceeded';
  else if (ratio >= BUDGET_WARNING_RATIO) status = 'warning';

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <CategoryIcon categoryId={categoryId} size={64} />
        <Text style={typography.caption}>{formatMonthLabel(selectedMonth)}</Text>
        <Text style={[typography.hero, { color: isIncome ? colors.income : colors.text }]}>
          {formatMoney(data.monthTotal, currency)}
        </Text>
        <Text style={typography.caption}>
          {data.monthItems.length} transactions · {data.allTimeCount} all time
        </Text>
      </View>

      {!isIncome ? (
        <Card>
          <SectionHeader title="Category budget" />
          {limit > 0 ? (
            <>
              <ProgressBar ratio={ratio} color={getStatusColor(status, category.color)} height={10} />
              <View style={styles.row}>
                <Text style={typography.caption}>{formatPercent(ratio)} of {formatMoney(limit, currency)}</Text>
                <Text style={[typography.caption, status === 'exceeded' && { color: colors.expense }]}>
                  {limit - data.monthTotal >= 0
                    ? `${formatMoney(limit - data.monthTotal, currency)} left`
                    : `${formatMoney(data.monthTotal - limit, currency)} over`}
                </Text>
              </View>
            </>
          ) : (
            <Text style={typography.caption}>No limit is set for this category.</Text>
          )}
          <PrimaryButton
            title={limit > 0 ? 'Edit limit' : 'Set a limit'}
            variant="secondary"
            icon="options-outline"
            onPress={() => navigation.navigate('EditBudget', { categoryId })}
            style={styles.button}
          />
        </Card>
      ) : null}

      <Card>
        <SectionHeader title="6-month trend" />
        <Text style={[typography.caption, styles.average]}>
          Monthly average: {formatMoney(data.average, currency)}
        </Text>
        <BarChart data={data.trend} color={category.color} highlightColor={colors.text} />
      </Card>

      <Card>
        <SectionHeader
          title="Transactions"
          actionLabel="Add"
          onAction={() => navigation.navigate('AddTransaction', { type, category: categoryId })}
        />
        {data.monthItems.length ? (
          data.monthItems.map((tx) => (
            <TransactionItem
              key={tx.id}
              transaction={tx}
              currency={currency}
              onPress={() => navigation.push('TransactionDetails', { transactionId: tx.id })}
            />
          ))
        ) : (
          <EmptyState title="Nothing here yet" message={`No ${category.label.toLowerCase()} transactions this month.`} />
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.lg, paddingBottom: 48 },
  hero: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  button: { marginTop: spacing.lg },
  average: { marginTop: -spacing.sm, marginBottom: spacing.md },
});
