import { useLayoutEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import MoneyInput from '../components/MoneyInput';
import Chip from '../components/Chip';
import { RatesError, RatesLoading } from '../components/RatesStatus';
import useExchangeRates from '../hooks/useExchangeRates';
import { selectBalance } from '../redux/selectors';
import { CURRENCIES, getCurrency } from '../constants/currencies';
import { APP_INFO } from '../constants/app';
import { formatTimestamp } from '../utils/dates';
import { formatMoney, formatNumber } from '../utils/format';
import { colors, radius, spacing, typography } from '../theme';

export default function ExchangeRatesScreen({ navigation }) {
  const balance = useSelector(selectBalance);
  const { rates, status, error, lastUpdate, nextUpdate, fetchedAt, currency, refresh, isStale } = useExchangeRates();
  const [amount, setAmount] = useState(String(Math.round(Math.max(balance, 0) * 100) / 100));
  const [target, setTarget] = useState(currency === 'EUR' ? 'USD' : 'EUR');

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={refresh} hitSlop={10} disabled={status === 'loading'}>
          <Ionicons name="refresh" size={22} color={status === 'loading' ? colors.textMuted : colors.primary} />
        </Pressable>
      ),
    });
  }, [navigation, refresh, status]);

  const targets = useMemo(() => CURRENCIES.filter((item) => item.code !== currency), [currency]);
  const activeTarget = target === currency ? targets[0].code : target;
  const hasRates = !isStale && Object.keys(rates).length > 0;
  const converted = hasRates ? (Number(amount) || 0) * (rates[activeTarget] || 0) : 0;
  const base = getCurrency(currency);

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} tintColor={colors.primary} />}
    >
      <Card variant="highlight">
        <Text style={typography.caption}>Your current balance</Text>
        <Text style={typography.hero}>{formatMoney(balance, currency)}</Text>
        <Text style={[typography.caption, styles.subtle]}>
          Base currency: {base.flag} {base.name}
        </Text>
      </Card>

      {status === 'loading' && !hasRates ? (
        <Card>
          <RatesLoading />
        </Card>
      ) : null}

      {status === 'failed' ? (
        <Card>
          <RatesError message={error} onRetry={refresh} />
        </Card>
      ) : null}

      {hasRates ? (
        <>
          <Card>
            <SectionHeader title="Currency converter" />
            <MoneyInput value={amount} onChangeText={setAmount} currencyCode={currency} />
            <View style={styles.quick}>
              <Chip label="Use balance" onPress={() => setAmount(String(Math.round(Math.max(balance, 0) * 100) / 100))} />
              <Chip label="100" onPress={() => setAmount('100')} />
              <Chip label="1,000" onPress={() => setAmount('1000')} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.targets}>
              {targets.map((item) => (
                <Chip
                  key={item.code}
                  label={`${item.flag} ${item.code}`}
                  selected={item.code === activeTarget}
                  onPress={() => setTarget(item.code)}
                />
              ))}
            </ScrollView>
            <View style={styles.result}>
              <Text style={typography.caption}>
                {formatMoney(Number(amount) || 0, currency)} equals
              </Text>
              <Text style={styles.resultValue} numberOfLines={1} adjustsFontSizeToFit>
                {formatMoney(converted, activeTarget)}
              </Text>
              <Text style={typography.small}>
                1 {currency} = {formatNumber(rates[activeTarget] || 0, 4)} {activeTarget}
              </Text>
            </View>
          </Card>

          <Card>
            <SectionHeader title="Balance in other currencies" />
            {targets.map((item, index) => (
              <View key={item.code} style={[styles.rateRow, index > 0 && styles.divider]}>
                <Text style={styles.flag}>{item.flag}</Text>
                <View style={styles.rateText}>
                  <Text style={typography.body}>{item.code}</Text>
                  <Text style={typography.small}>
                    1 {currency} = {formatNumber(rates[item.code] || 0, 4)}
                  </Text>
                </View>
                <Text style={styles.rateValue}>{formatMoney(balance * (rates[item.code] || 0), item.code)}</Text>
              </View>
            ))}
          </Card>

          <Card>
            <View style={styles.updateRow}>
              <Ionicons name="time-outline" size={18} color={colors.textSecondary} />
              <View style={styles.rateText}>
                <Text style={typography.caption}>Rates last updated: {formatTimestamp(lastUpdate)}</Text>
                <Text style={typography.caption}>Next provider update: {formatTimestamp(nextUpdate)}</Text>
                <Text style={typography.caption}>Fetched on this device: {formatTimestamp(fetchedAt)}</Text>
                <Text style={[typography.small, styles.source]}>Source: {APP_INFO.ratesProvider}</Text>
              </View>
            </View>
            {status === 'loading' ? <Text style={[typography.small, styles.source]}>Refreshing…</Text> : null}
          </Card>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.lg, paddingBottom: 48 },
  subtle: { marginTop: spacing.xs },
  quick: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  targets: { gap: spacing.sm, marginTop: spacing.md },
  result: {
    marginTop: spacing.lg,
    backgroundColor: colors.surfaceLight,
    borderRadius: radius.md,
    padding: spacing.lg,
    alignItems: 'center',
    gap: 4,
  },
  resultValue: { color: colors.primary, fontSize: 30, fontWeight: '800' },
  rateRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  flag: { fontSize: 24 },
  rateText: { flex: 1, gap: 2 },
  rateValue: { color: colors.text, fontWeight: '700', fontSize: 15 },
  updateRow: { flexDirection: 'row', gap: spacing.md },
  source: { marginTop: spacing.xs },
});
