import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CategoryIcon from './CategoryIcon';
import ProgressBar, { getStatusColor } from './ProgressBar';
import { getCategory } from '../constants/categories';
import { formatMoney } from '../utils/format';
import { colors, spacing, typography } from '../theme';

export default function BudgetRow({ item, currency, onPress, showWarnings = true }) {
  const category = getCategory(item.categoryId);
  const statusColor = showWarnings ? getStatusColor(item.status, category.color) : category.color;
  const hasLimit = item.limit > 0;

  let caption = 'No limit set';
  if (hasLimit) {
    caption = item.remaining >= 0
      ? `${formatMoney(item.remaining, currency)} left`
      : `${formatMoney(-item.remaining, currency)} over budget`;
  }

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
      <CategoryIcon categoryId={item.categoryId} size={40} />
      <View style={styles.body}>
        <View style={styles.top}>
          <Text style={typography.body}>{category.label}</Text>
          <Text style={styles.amounts}>
            {formatMoney(item.spent, currency)}
            {hasLimit ? <Text style={styles.limit}> / {formatMoney(item.limit, currency)}</Text> : null}
          </Text>
        </View>
        {hasLimit ? <ProgressBar ratio={item.ratio} color={statusColor} height={6} /> : null}
        <View style={styles.bottom}>
          <Text style={[typography.small, showWarnings && item.status === 'exceeded' && { color: colors.expense }]}>
            {caption}
          </Text>
          {showWarnings && (item.status === 'warning' || item.status === 'exceeded') ? (
            <View style={styles.badge}>
              <Ionicons name="warning" size={11} color={statusColor} />
              <Text style={[styles.badgeText, { color: statusColor }]}>
                {item.status === 'exceeded' ? 'Exceeded' : 'Near limit'}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm + 2 },
  body: { flex: 1, gap: 6 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amounts: { color: colors.text, fontWeight: '700', fontSize: 14 },
  limit: { color: colors.textMuted, fontWeight: '600' },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  badgeText: { fontSize: 11, fontWeight: '700' },
});
