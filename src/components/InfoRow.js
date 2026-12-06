import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function InfoRow({ label, value, valueColor = colors.text, last, mono }) {
  return (
    <View style={[styles.row, !last && styles.divider]}>
      <Text style={typography.caption}>{label}</Text>
      <Text style={[styles.value, { color: valueColor }, mono && styles.mono]} numberOfLines={3}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingVertical: spacing.md, gap: spacing.lg },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  value: { flex: 1, textAlign: 'right', fontSize: 15, fontWeight: '600' },
  mono: { fontFamily: 'Courier', fontSize: 13 },
});
