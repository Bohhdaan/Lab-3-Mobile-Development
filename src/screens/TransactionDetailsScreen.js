import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Card from '../components/Card';
import CategoryIcon from '../components/CategoryIcon';
import InfoRow from '../components/InfoRow';
import PrimaryButton from '../components/PrimaryButton';
import EmptyState from '../components/EmptyState';
import ProgressBar from '../components/ProgressBar';
import { removeTransaction } from '../redux/slices/transactionsSlice';
import { showToast } from '../redux/slices/uiSlice';
import { selectCategoryBudgets, selectCurrency, selectTransactionById, selectTransactions } from '../redux/selectors';
import { getCategory } from '../constants/categories';
import { formatFullDate, formatTimestamp, getMonthRange } from '../utils/dates';
import { formatMoney, formatPercent } from '../utils/format';
import { filterByRange } from '../utils/stats';
import { colors, radius, spacing, typography } from '../theme';

export default function TransactionDetailsScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { transactionId } = route.params;
  const transaction = useSelector((state) => selectTransactionById(state, transactionId));
  const transactions = useSelector(selectTransactions);
  const categoryBudgets = useSelector(selectCategoryBudgets);
  const currency = useSelector(selectCurrency);

  if (!transaction) {
    return (
      <View style={styles.flex}>
        <EmptyState icon="trash-outline" title="Transaction not found" message="It may have been deleted." />
      </View>
    );
  }

  const category = getCategory(transaction.category);
  const isIncome = transaction.type === 'income';
  const { start, end } = getMonthRange(transaction.date.slice(0, 7));
  const categoryMonthTotal = filterByRange(transactions, start, end)
    .filter((tx) => tx.category === transaction.category && tx.type === transaction.type)
    .reduce((sum, tx) => sum + tx.amount, 0);
  const shareOfCategory = categoryMonthTotal > 0 ? transaction.amount / categoryMonthTotal : 0;
  const categoryLimit = !isIncome ? categoryBudgets[transaction.category] : 0;

  const confirmDelete = () => {
    Alert.alert('Delete transaction', `Delete "${transaction.description}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          navigation.goBack();
          dispatch(removeTransaction(transaction.id));
          dispatch(showToast('Transaction deleted', 'info'));
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <CategoryIcon categoryId={transaction.category} size={68} />
        <Text style={[styles.amount, { color: isIncome ? colors.income : colors.text }]}>
          {formatMoney(isIncome ? transaction.amount : -transaction.amount, currency, { signed: true })}
        </Text>
        <Text style={typography.body}>{transaction.description}</Text>
        <View style={[styles.typePill, { backgroundColor: isIncome ? colors.primarySoft : colors.expenseSoft }]}>
          <Text style={[styles.typeText, { color: isIncome ? colors.income : colors.expense }]}>
            {isIncome ? 'Income' : 'Expense'}
          </Text>
        </View>
      </View>

      <Card>
        <InfoRow label="Category" value={category.label} valueColor={category.color} />
        <InfoRow label="Description" value={transaction.description} />
        <InfoRow label="Date" value={formatFullDate(transaction.date)} />
        <InfoRow label="Type" value={isIncome ? 'Income' : 'Expense'} />
        <InfoRow label="Note" value={transaction.note || '—'} />
        <InfoRow label="Created" value={formatTimestamp(transaction.createdAt)} />
        {transaction.updatedAt ? <InfoRow label="Last edited" value={formatTimestamp(transaction.updatedAt)} /> : null}
        <InfoRow label="Transaction ID" value={transaction.id} mono last />
      </Card>

      <Card>
        <Text style={typography.h3}>Additional information</Text>
        <Text style={[typography.caption, styles.insight]}>
          This is {formatPercent(shareOfCategory)} of all {category.label.toLowerCase()} {isIncome ? 'income' : 'spending'} in
          its month ({formatMoney(categoryMonthTotal, currency)} in total).
        </Text>
        {categoryLimit ? (
          <View style={styles.budget}>
            <View style={styles.budgetRow}>
              <Text style={typography.caption}>Category budget used</Text>
              <Text style={typography.caption}>
                {formatMoney(categoryMonthTotal, currency)} / {formatMoney(categoryLimit, currency)}
              </Text>
            </View>
            <ProgressBar
              ratio={categoryMonthTotal / categoryLimit}
              color={categoryMonthTotal > categoryLimit ? colors.expense : category.color}
            />
          </View>
        ) : null}
        <PrimaryButton
          title={`View ${category.label} details`}
          variant="secondary"
          icon="stats-chart-outline"
          onPress={() => navigation.navigate('CategoryDetails', { categoryId: transaction.category })}
          style={styles.categoryButton}
        />
      </Card>

      <View style={styles.actions}>
        <PrimaryButton
          title="Edit"
          icon="create-outline"
          onPress={() => navigation.navigate('AddTransaction', { transactionId: transaction.id })}
          style={styles.flexButton}
        />
        <PrimaryButton title="Delete" icon="trash-outline" variant="danger" onPress={confirmDelete} style={styles.flexButton} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.lg, paddingBottom: 48 },
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  amount: { fontSize: 38, fontWeight: '800', marginTop: spacing.sm },
  typePill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.round },
  typeText: { fontWeight: '700', fontSize: 12 },
  insight: { marginTop: spacing.sm, lineHeight: 19 },
  budget: { marginTop: spacing.lg, gap: spacing.sm },
  budgetRow: { flexDirection: 'row', justifyContent: 'space-between' },
  categoryButton: { marginTop: spacing.lg },
  actions: { flexDirection: 'row', gap: spacing.md },
  flexButton: { flex: 1 },
});
