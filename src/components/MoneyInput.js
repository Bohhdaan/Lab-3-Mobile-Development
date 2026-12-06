import { forwardRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { getCurrency } from '../constants/currencies';
import { sanitizeAmountInput } from '../utils/validation';
import { colors, radius, spacing } from '../theme';

function MoneyInput({ value, onChangeText, currencyCode, placeholder = '0', error, compact, ...rest }, ref) {
  const currency = getCurrency(currencyCode);
  return (
    <View style={[styles.wrap, compact && styles.compact, error && styles.error]}>
      {!currency.symbolAfter ? <Text style={styles.symbol}>{currency.symbol}</Text> : null}
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(text) => onChangeText(sanitizeAmountInput(text))}
        keyboardType="decimal-pad"
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, compact && styles.inputCompact]}
        maxLength={10}
        {...rest}
      />
      {currency.symbolAfter ? <Text style={styles.symbol}>{currency.symbol}</Text> : null}
    </View>
  );
}

export default forwardRef(MoneyInput);

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  compact: { minWidth: 110 },
  error: { borderColor: colors.expense },
  symbol: { color: colors.textSecondary, fontSize: 16, fontWeight: '700' },
  input: { flex: 1, color: colors.text, fontSize: 22, fontWeight: '800', paddingVertical: spacing.md, paddingHorizontal: 6 },
  inputCompact: { fontSize: 16, fontWeight: '700', paddingVertical: spacing.sm, textAlign: 'right' },
});
