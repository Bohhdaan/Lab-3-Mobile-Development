import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Card from '../components/Card';
import CategoryIcon from '../components/CategoryIcon';
import MoneyInput from '../components/MoneyInput';
import PrimaryButton from '../components/PrimaryButton';
import Chip from '../components/Chip';
import { setAllBudgets } from '../redux/slices/budgetSlice';
import { showToast } from '../redux/slices/uiSlice';
import { selectCategoryBudgets, selectCurrency, selectMonthlyBudget } from '../redux/selectors';
import { EXPENSE_CATEGORIES } from '../constants/categories';
import { MAX_AMOUNT } from '../constants/app';
import useMoney from '../hooks/useMoney';
import { colors, spacing, typography } from '../theme';

const toInput = (value) => (value ? String(value) : '');

export default function EditBudgetScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const money = useMoney();
  const currency = useSelector(selectCurrency);
  const monthlyBudget = useSelector(selectMonthlyBudget);
  const categoryBudgets = useSelector(selectCategoryBudgets);
  const focusCategory = route.params?.categoryId;

  const [total, setTotal] = useState(toInput(monthlyBudget));
  const [limits, setLimits] = useState(() =>
    Object.fromEntries(EXPENSE_CATEGORIES.map((category) => [category.id, toInput(categoryBudgets[category.id])])),
  );
  const [error, setError] = useState(null);

  const allocated = Object.values(limits).reduce((sum, value) => sum + (Number(value) || 0), 0);
  const totalValue = Number(total) || 0;

  const handleSave = () => {
    if (!total || totalValue <= 0) {
      setError('Monthly budget must be greater than zero');
      return;
    }
    if (totalValue > MAX_AMOUNT || Object.values(limits).some((value) => Number(value) > MAX_AMOUNT)) {
      setError('One of the amounts is too large');
      return;
    }
    const nextLimits = {};
    Object.entries(limits).forEach(([id, value]) => {
      const amount = Math.round((Number(value) || 0) * 100) / 100;
      if (amount > 0) nextLimits[id] = amount;
    });
    dispatch(setAllBudgets({ monthlyBudget: Math.round(totalValue * 100) / 100, categoryBudgets: nextLimits }));
    dispatch(showToast('Budget saved'));
    navigation.goBack();
  };

  const distributeEvenly = () => {
    if (totalValue <= 0) return;
    const share = Math.floor(totalValue / EXPENSE_CATEGORIES.length);
    setLimits(Object.fromEntries(EXPENSE_CATEGORIES.map((category) => [category.id, String(share)])));
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={typography.h3}>Monthly total budget</Text>
          <Text style={[typography.caption, styles.hint]}>The maximum you plan to spend each month.</Text>
          <MoneyInput
            value={total}
            onChangeText={(value) => {
              setTotal(value);
              setError(null);
            }}
            currencyCode={currency}
            error={Boolean(error)}
          />
          <View style={styles.quick}>
            {[1500, 2500, 3500, 5000].map((value) => (
              <Chip key={value} label={money(value, { compact: true })} selected={totalValue === value} onPress={() => setTotal(String(value))} />
            ))}
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </Card>

        <Card>
          <View style={styles.headerRow}>
            <Text style={typography.h3}>Category limits</Text>
            <Text style={[typography.caption, allocated > totalValue && { color: colors.warning }]}>
              {money(allocated)} / {money(totalValue)}
            </Text>
          </View>
          <Text style={[typography.caption, styles.hint]}>Leave empty to remove a category limit.</Text>
          {EXPENSE_CATEGORIES.map((category, index) => (
            <View key={category.id} style={[styles.categoryRow, index > 0 && styles.divider]}>
              <CategoryIcon categoryId={category.id} size={36} />
              <Text style={[typography.body, styles.categoryLabel]}>{category.label}</Text>
              <MoneyInput
                compact
                value={limits[category.id]}
                onChangeText={(value) => setLimits((current) => ({ ...current, [category.id]: value }))}
                currencyCode={currency}
                autoFocus={focusCategory === category.id}
                placeholder="No limit"
              />
            </View>
          ))}
          <PrimaryButton
            title="Split total evenly"
            variant="secondary"
            icon="git-compare-outline"
            onPress={distributeEvenly}
            style={styles.split}
          />
        </Card>

        <PrimaryButton title="Save budget" icon="checkmark" onPress={handleSave} />
        <PrimaryButton title="Cancel" variant="secondary" onPress={() => navigation.goBack()} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.lg, paddingBottom: 48 },
  hint: { marginTop: 4, marginBottom: spacing.md },
  quick: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, flexWrap: 'wrap' },
  error: { color: colors.expense, fontWeight: '600', marginTop: spacing.sm },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  categoryLabel: { flex: 1 },
  split: { marginTop: spacing.md },
});
