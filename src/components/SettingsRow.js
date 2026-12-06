import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../theme';

export default function SettingsRow({ icon, iconColor = colors.secondary, label, value, onPress, switchValue, onToggle, destructive, last }) {
  const hasSwitch = typeof switchValue === 'boolean';
  const content = (
    <View style={[styles.row, !last && styles.divider]}>
      <View style={[styles.iconWrap, { backgroundColor: `${destructive ? colors.expense : iconColor}22` }]}>
        <Ionicons name={icon} size={18} color={destructive ? colors.expense : iconColor} />
      </View>
      <Text style={[typography.body, styles.label, destructive && { color: colors.expense }]}>{label}</Text>
      {value ? <Text style={[typography.caption, styles.value]} numberOfLines={1}>{value}</Text> : null}
      {hasSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onToggle}
          trackColor={{ false: colors.surfaceLight, true: colors.primary }}
          thumbColor={colors.text}
          ios_backgroundColor={colors.surfaceLight}
        />
      ) : null}
      {onPress && !hasSwitch ? <Ionicons name="chevron-forward" size={18} color={colors.textMuted} /> : null}
    </View>
  );

  if (onPress && !hasSwitch) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.6 }}>
        {content}
      </Pressable>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, gap: spacing.md },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  iconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1 },
  value: { maxWidth: 150 },
});
