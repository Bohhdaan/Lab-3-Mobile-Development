import { useLayoutEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import SegmentedControl from '../components/SegmentedControl';
import CategoryPicker from '../components/CategoryPicker';
import DateSelector from '../components/DateSelector';
import PrimaryButton from '../components/PrimaryButton';
import Chip from '../components/Chip';
import { addTransaction, updateTransaction } from '../redux/slices/transactionsSlice';
import { showToast } from '../redux/slices/uiSlice';
import { selectCurrency, selectTransactionById } from '../redux/selectors';
import { getCategoriesByType, getCategory } from '../constants/categories';
import { getCurrency } from '../constants/currencies';
import { todayKey } from '../utils/dates';
import { sanitizeAmountInput, validateTransaction } from '../utils/validation';
import { colors, radius, spacing, typography } from '../theme';

const TYPE_OPTIONS = [
  { value: 'expense', label: 'Expense', color: colors.expense },
  { value: 'income', label: 'Income', color: colors.income },
];

const QUICK_AMOUNTS = [10, 25, 50, 100];

export default function AddTransactionScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const transactionId = route.params?.transactionId;
  const existing = useSelector((state) => (transactionId ? selectTransactionById(state, transactionId) : null));
  const currency = getCurrency(useSelector(selectCurrency));

  const [type, setType] = useState(existing?.type || route.params?.type || 'expense');
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [category, setCategory] = useState(existing?.category || route.params?.category || null);
  const [description, setDescription] = useState(existing?.description || '');
  const [note, setNote] = useState(existing?.note || '');
  const [date, setDate] = useState(existing?.date || todayKey());
  const [errors, setErrors] = useState({});

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
          <Text style={styles.headerCancel}>Cancel</Text>
        </Pressable>
      ),
    });
  }, [navigation]);

  const changeType = (nextType) => {
    if (nextType === type) return;
    setType(nextType);
    setCategory(null);
  };

  const addQuickAmount = (value) => {
    const next = (Number(amount) || 0) + value;
    setAmount(String(Math.round(next * 100) / 100));
    setErrors((current) => ({ ...current, amount: undefined }));
  };

  const handleSave = () => {
    const validation = validateTransaction({ amount, category, description });
    setErrors(validation);
    if (Object.keys(validation).length) return;

    const payload = {
      type,
      amount: Math.round(Number(amount) * 100) / 100,
      category,
      description: description.trim() || getCategory(category).label,
      note: note.trim(),
      date,
    };

    if (existing) {
      dispatch(updateTransaction({ id: existing.id, changes: payload }));
      dispatch(showToast('Transaction updated'));
    } else {
      dispatch(addTransaction(payload));
      dispatch(showToast(type === 'income' ? 'Income added' : 'Expense added'));
    }
    navigation.goBack();
  };

  const accent = type === 'income' ? colors.income : colors.expense;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={80}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <SegmentedControl options={TYPE_OPTIONS} value={type} onChange={changeType} />

        <View style={[styles.amountCard, errors.amount && styles.errorBorder]}>
          <Text style={typography.caption}>Amount</Text>
          <View style={styles.amountRow}>
            {!currency.symbolAfter ? <Text style={[styles.currency, { color: accent }]}>{currency.symbol}</Text> : null}
            <TextInput
              value={amount}
              onChangeText={(text) => {
                setAmount(sanitizeAmountInput(text));
                if (errors.amount) setErrors((current) => ({ ...current, amount: undefined }));
              }}
              placeholder="0.00"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
              style={styles.amountInput}
              maxLength={10}
              autoFocus={!existing}
            />
            {currency.symbolAfter ? <Text style={[styles.currency, { color: accent }]}>{currency.symbol}</Text> : null}
          </View>
          <View style={styles.quickRow}>
            {QUICK_AMOUNTS.map((value) => (
              <Chip key={value} label={`+${value}`} onPress={() => addQuickAmount(value)} />
            ))}
          </View>
          {errors.amount ? <Text style={styles.error}>{errors.amount}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Category</Text>
          <CategoryPicker
            categories={getCategoriesByType(type)}
            value={category}
            onChange={(id) => {
              setCategory(id);
              if (errors.category) setErrors((current) => ({ ...current, category: undefined }));
            }}
          />
          {errors.category ? <Text style={styles.error}>{errors.category}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder={category ? getCategory(category).label : 'What was it for?'}
            placeholderTextColor={colors.textMuted}
            style={[styles.input, errors.description && styles.errorBorder]}
            maxLength={60}
          />
          {errors.description ? <Text style={styles.error}>{errors.description}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Date</Text>
          <DateSelector value={date} onChange={setDate} />
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Note (optional)</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Add extra details"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, styles.noteInput]}
            multiline
            maxLength={200}
          />
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            title={existing ? 'Save changes' : `Add ${type === 'income' ? 'income' : 'expense'}`}
            icon="checkmark"
            onPress={handleSave}
          />
          <PrimaryButton title="Cancel" variant="secondary" onPress={() => navigation.goBack()} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.xl, paddingBottom: 60 },
  headerCancel: { color: colors.primary, fontSize: 16, fontWeight: '600' },
  amountCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  currency: { fontSize: 32, fontWeight: '800', marginHorizontal: 4 },
  amountInput: {
    color: colors.text,
    fontSize: 44,
    fontWeight: '800',
    minWidth: 120,
    textAlign: 'center',
    paddingVertical: 4,
  },
  quickRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  field: { gap: spacing.sm },
  fieldLabel: { ...typography.caption, fontWeight: '700', color: colors.textSecondary },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: 15,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  noteInput: { minHeight: 80, textAlignVertical: 'top' },
  error: { color: colors.expense, fontSize: 13, fontWeight: '600' },
  errorBorder: { borderColor: colors.expense },
  actions: { gap: spacing.md, marginTop: spacing.sm },
});
