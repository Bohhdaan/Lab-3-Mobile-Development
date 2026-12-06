import { Pressable, StyleSheet, Text, View } from 'react-native';
import ProgressBar from './ProgressBar';
import CategoryIcon from './CategoryIcon';
import { getCategory } from '../constants/categories';
import { formatMoney, formatPercent } from '../utils/format';
import { colors, spacing, typography } from '../theme';

export default function CategoryBreakdown({ items, currency, onSelect, limit }) {
  const visible = limit ? items.slice(0, limit) : items;
  return (
    <View>
      {visible.map((item, index) => {
        const category = getCategory(item.categoryId);
        return (
          <Pressable
            key={item.categoryId}
            onPress={() => onSelect?.(item.categoryId)}
            style={({ pressed }) => [styles.row, index > 0 && styles.spaced, pressed && { opacity: 0.6 }]}
          >
            <CategoryIcon categoryId={item.categoryId} size={36} />
            <View style={styles.body}>
              <View style={styles.top}>
                <Text style={typography.body}>{category.label}</Text>
                <Text style={styles.amount}>{formatMoney(item.amount, currency)}</Text>
              </View>
              <View style={styles.bottom}>
                <View style={styles.bar}>
                  <ProgressBar ratio={item.share} color={category.color} height={5} />
                </View>
                <Text style={styles.share}>{formatPercent(item.share)}</Text>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  spaced: { marginTop: spacing.md },
  body: { flex: 1, gap: 6 },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  amount: { color: colors.text, fontWeight: '700', fontSize: 14 },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bar: { flex: 1 },
  share: { color: colors.textSecondary, fontSize: 12, fontWeight: '600', width: 36, textAlign: 'right' },
});
