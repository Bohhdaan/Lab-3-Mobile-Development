import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { addMonths, currentMonthKey, formatMonthLabel } from '../utils/dates';
import { colors, radius, spacing } from '../theme';

export default function MonthSelector({ value, onChange }) {
  const isCurrent = value >= currentMonthKey();
  return (
    <View style={styles.container}>
      <Pressable onPress={() => onChange(addMonths(value, -1))} hitSlop={8} style={styles.arrow}>
        <Ionicons name="chevron-back" size={18} color={colors.text} />
      </Pressable>
      <Text style={styles.label}>{formatMonthLabel(value)}</Text>
      <Pressable
        onPress={() => onChange(addMonths(value, 1))}
        disabled={isCurrent}
        hitSlop={8}
        style={[styles.arrow, isCurrent && styles.disabled]}
      >
        <Ionicons name="chevron-forward" size={18} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
  },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.3 },
  label: { color: colors.text, fontWeight: '700', fontSize: 15, marginHorizontal: spacing.md },
});
