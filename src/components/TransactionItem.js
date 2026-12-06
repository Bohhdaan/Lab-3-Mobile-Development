import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import CategoryIcon from './CategoryIcon';
import { getCategory } from '../constants/categories';
import { formatRelativeDate } from '../utils/dates';
import { formatMoney } from '../utils/format';
import { colors, spacing, typography } from '../theme';

function TransactionItem({ transaction, currency, onPress, showDate = true }) {
  const category = getCategory(transaction.category);
  const isIncome = transaction.type === 'income';
  const amount = isIncome ? transaction.amount : -transaction.amount;

  return (
    <Pressable
      onPress={() => onPress?.(transaction)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <CategoryIcon categoryId={transaction.category} />
      <View style={styles.texts}>
        <Text style={typography.body} numberOfLines={1}>
          {transaction.description}
        </Text>
        <Text style={[typography.caption, styles.meta]} numberOfLines={1}>
          {category.label}
          {showDate ? ` · ${formatRelativeDate(transaction.date)}` : ''}
        </Text>
      </View>
      <Text style={[styles.amount, { color: isIncome ? colors.income : colors.text }]}>
        {formatMoney(amount, currency, { signed: true })}
      </Text>
    </Pressable>
  );
}

export default memo(TransactionItem);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm + 2, gap: spacing.md },
  pressed: { opacity: 0.6 },
  texts: { flex: 1 },
  meta: { marginTop: 2 },
  amount: { fontSize: 15, fontWeight: '700' },
});
