import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../components/ScreenHeader';
import SegmentedControl from '../components/SegmentedControl';
import Chip from '../components/Chip';
import TransactionItem from '../components/TransactionItem';
import EmptyState from '../components/EmptyState';
import { selectCurrency, selectSortedTransactions } from '../redux/selectors';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, getCategory } from '../constants/categories';
import { groupByDate } from '../utils/stats';
import { formatRelativeDate } from '../utils/dates';
import { formatMoney } from '../utils/format';
import { colors, radius, spacing, typography } from '../theme';

const TYPE_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'expense', label: 'Expenses', color: colors.expense },
  { value: 'income', label: 'Income' },
];

export default function TransactionsScreen({ navigation }) {
  const transactions = useSelector(selectSortedTransactions);
  const currency = useSelector(selectCurrency);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState(null);

  const categoryOptions = useMemo(() => {
    if (typeFilter === 'expense') return EXPENSE_CATEGORIES;
    if (typeFilter === 'income') return INCOME_CATEGORIES;
    return [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  }, [typeFilter]);

  const changeType = (type) => {
    setTypeFilter(type);
    if (!categoryFilter || type === 'all') return;
    const allowed = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    if (!allowed.some((category) => category.id === categoryFilter)) setCategoryFilter(null);
  };

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter && tx.category !== categoryFilter) return false;
      if (!search) return true;
      return (
        tx.description.toLowerCase().includes(search) ||
        getCategory(tx.category).label.toLowerCase().includes(search) ||
        String(tx.amount).includes(search)
      );
    });
  }, [transactions, query, typeFilter, categoryFilter]);

  const sections = useMemo(() => groupByDate(filtered), [filtered]);

  const openTransaction = useCallback(
    (transaction) => navigation.navigate('TransactionDetails', { transactionId: transaction.id }),
    [navigation],
  );

  const header = (
    <View style={styles.headerBlock}>
      <ScreenHeader
        title="Transactions"
        subtitle={`${filtered.length} of ${transactions.length} transactions`}
        actionIcon="add"
        actionLabel="Add transaction"
        onAction={() => navigation.navigate('AddTransaction')}
      />
      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search description, category, amount"
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      <SegmentedControl options={TYPE_OPTIONS} value={typeFilter} onChange={changeType} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip label="All categories" selected={!categoryFilter} onPress={() => setCategoryFilter(null)} />
        {categoryOptions.map((category) => (
          <Chip
            key={category.id}
            label={category.label}
            icon={category.icon}
            color={category.color}
            selected={categoryFilter === category.id}
            onPress={() => setCategoryFilter(categoryFilter === category.id ? null : category.id)}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={15}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{formatRelativeDate(section.date)}</Text>
            <Text style={[styles.sectionTotal, { color: section.total >= 0 ? colors.income : colors.textSecondary }]}>
              {formatMoney(section.total, currency, { signed: true })}
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.itemWrap}>
            <TransactionItem transaction={item} currency={currency} onPress={openTransaction} showDate={false} />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="No transactions found"
            message="Try changing the search text or filters."
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.xl, paddingBottom: 40 },
  headerBlock: { gap: spacing.lg, marginBottom: spacing.sm },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 15, paddingVertical: spacing.md },
  chips: { gap: spacing.sm, paddingRight: spacing.xl },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  sectionTitle: { ...typography.caption, fontWeight: '700' },
  sectionTotal: { fontSize: 13, fontWeight: '700' },
  itemWrap: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.xs,
  },
});
