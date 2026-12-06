import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Chip from './Chip';
import { addDays, formatFullDate, todayKey } from '../utils/dates';
import { colors, radius, spacing } from '../theme';

export default function DateSelector({ value, onChange }) {
  const today = todayKey();
  const yesterday = addDays(today, -1);
  const isToday = value >= today;

  return (
    <View style={styles.container}>
      <View style={styles.stepper}>
        <Pressable onPress={() => onChange(addDays(value, -1))} style={styles.arrow} hitSlop={6}>
          <Ionicons name="chevron-back" size={18} color={colors.text} />
        </Pressable>
        <View style={styles.center}>
          <Ionicons name="calendar-outline" size={16} color={colors.primary} />
          <Text style={styles.label}>{formatFullDate(value)}</Text>
        </View>
        <Pressable
          onPress={() => onChange(addDays(value, 1))}
          disabled={isToday}
          style={[styles.arrow, isToday && styles.disabled]}
          hitSlop={6}
        >
          <Ionicons name="chevron-forward" size={18} color={colors.text} />
        </Pressable>
      </View>
      <View style={styles.quick}>
        <Chip label="Today" selected={value === today} onPress={() => onChange(today)} />
        <Chip label="Yesterday" selected={value === yesterday} onPress={() => onChange(yesterday)} />
        <Chip label="Week ago" selected={value === addDays(today, -7)} onPress={() => onChange(addDays(today, -7))} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
  },
  arrow: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.3 },
  center: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  label: { color: colors.text, fontWeight: '600', fontSize: 14 },
  quick: { flexDirection: 'row', gap: spacing.sm },
});
