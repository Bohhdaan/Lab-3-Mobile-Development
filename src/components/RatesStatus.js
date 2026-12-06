import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import { colors, spacing, typography } from '../theme';

export function RatesLoading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} />
      <Text style={typography.caption}>Loading latest exchange rates…</Text>
    </View>
  );
}

export function RatesError({ message, onRetry }) {
  return (
    <View style={styles.center}>
      <View style={styles.errorIcon}>
        <Ionicons name="cloud-offline-outline" size={24} color={colors.expense} />
      </View>
      <Text style={typography.h3}>Could not load rates</Text>
      <Text style={[typography.caption, styles.message]}>{message}</Text>
      <PrimaryButton title="Retry" icon="refresh" onPress={onRetry} style={styles.retry} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg },
  errorIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.expenseSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { textAlign: 'center' },
  retry: { alignSelf: 'stretch', marginTop: spacing.sm },
});
