import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import ScreenContainer from '../components/ScreenContainer';
import ScreenHeader from '../components/ScreenHeader';
import Card from '../components/Card';
import Avatar from '../components/Avatar';
import SectionHeader from '../components/SectionHeader';
import SettingsRow from '../components/SettingsRow';
import CurrencyPicker from '../components/CurrencyPicker';
import PrimaryButton from '../components/PrimaryButton';
import { RatesError, RatesLoading } from '../components/RatesStatus';
import useMoney from '../hooks/useMoney';
import useExchangeRates from '../hooks/useExchangeRates';
import { selectBalance, selectSettings, selectTransactions } from '../redux/selectors';
import { setCurrency } from '../redux/slices/settingsSlice';
import { showToast } from '../redux/slices/uiSlice';
import { getCurrency } from '../constants/currencies';
import { APP_INFO } from '../constants/app';
import { currentMonthKey, formatMonthLabel, getMonthRange, formatTimestamp } from '../utils/dates';
import { filterByRange, sumByType } from '../utils/stats';
import { formatMoney, formatPercent } from '../utils/format';
import { colors, radius, spacing, typography } from '../theme';

const PREVIEW_CURRENCIES = ['EUR', 'PLN', 'UAH', 'GBP'];

export default function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const money = useMoney();
  const settings = useSelector(selectSettings);
  const transactions = useSelector(selectTransactions);
  const balance = useSelector(selectBalance);
  const { rates, status, error, refresh, isStale, lastUpdate, currency } = useExchangeRates();

  const summary = useMemo(() => {
    const monthKey = currentMonthKey();
    const { start, end } = getMonthRange(monthKey);
    const totals = sumByType(filterByRange(transactions, start, end));
    const months = new Set(transactions.map((tx) => tx.date.slice(0, 7))).size;
    return { ...totals, monthKey, months, saved: totals.income - totals.expense };
  }, [transactions]);

  const savingsRate = summary.income > 0 ? summary.saved / summary.income : 0;
  const previewCodes = PREVIEW_CURRENCIES.filter((code) => code !== currency).slice(0, 3);
  const changeCurrency = (code) => {
    dispatch(setCurrency(code));
    dispatch(showToast(`Currency changed to ${code}`, 'info'));
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Profile"
        actionIcon="settings-outline"
        actionLabel="Open settings"
        onAction={() => navigation.navigate('Settings')}
      />

      <Card style={styles.userCard}>
        <Avatar name={settings.userName} size={64} />
        <View style={styles.userInfo}>
          <Text style={typography.h2}>{settings.userName}</Text>
          <Text style={typography.caption}>Personal account</Text>
          <View style={styles.userStats}>
            <Text style={styles.userStat}>{transactions.length} transactions</Text>
            <Text style={styles.userStat}>· {summary.months} months tracked</Text>
          </View>
        </View>
      </Card>

      <Card>
        <SectionHeader title={`${formatMonthLabel(summary.monthKey)} summary`} />
        <View style={styles.summaryGrid}>
          <SummaryItem label="Income" value={money(summary.income)} color={colors.income} />
          <SummaryItem label="Expenses" value={money(summary.expense)} color={colors.expense} />
          <SummaryItem label="Saved" value={money(summary.saved, { signed: true })} color={summary.saved >= 0 ? colors.income : colors.expense} />
          <SummaryItem label="Savings rate" value={formatPercent(savingsRate)} color={colors.secondary} />
        </View>
      </Card>

      <Card>
        <SectionHeader title="Currency" />
        <Text style={[typography.caption, styles.hint]}>
          Display currency: {getCurrency(settings.currency).name}
        </Text>
        <CurrencyPicker value={settings.currency} onChange={changeCurrency} />
      </Card>

      <Card>
        <SectionHeader title="Exchange rates" actionLabel="Converter" onAction={() => navigation.navigate('ExchangeRates')} />
        {status === 'loading' && isStale ? <RatesLoading /> : null}
        {status === 'failed' ? <RatesError message={error} onRetry={refresh} /> : null}
        {!isStale && Object.keys(rates).length ? (
          <>
            <Text style={[typography.caption, styles.hint]}>Your balance of {money(balance)} equals:</Text>
            <View style={styles.previewRow}>
              {previewCodes.map((code) => (
                <View key={code} style={styles.previewItem}>
                  <Text style={typography.small}>
                    {getCurrency(code).flag} {code}
                  </Text>
                  <Text style={styles.previewValue} numberOfLines={1} adjustsFontSizeToFit>
                    {formatMoney(balance * (rates[code] || 0), code, { compact: true })}
                  </Text>
                </View>
              ))}
            </View>
            <Text style={[typography.small, styles.updated]}>Updated {formatTimestamp(lastUpdate)}</Text>
            <PrimaryButton
              title="Open currency converter"
              variant="secondary"
              icon="swap-horizontal"
              onPress={() => navigation.navigate('ExchangeRates')}
              style={styles.button}
            />
          </>
        ) : null}
      </Card>

      <Card>
        <SectionHeader title="Theme" />
        <View style={styles.themeRow}>
          <View style={styles.swatches}>
            {[colors.background, colors.surface, colors.primary, colors.secondary].map((color) => (
              <View key={color} style={[styles.swatch, { backgroundColor: color }]} />
            ))}
          </View>
          <View style={styles.flex}>
            <Text style={typography.body}>Midnight Dark</Text>
            <Text style={typography.caption}>Dark navy theme with green accents, optimised for OLED screens.</Text>
          </View>
        </View>
      </Card>

      <Card>
        <SettingsRow icon="settings-outline" label="Settings" onPress={() => navigation.navigate('Settings')} />
        <SettingsRow icon="wallet-outline" iconColor={colors.primary} label="Edit budget" onPress={() => navigation.navigate('EditBudget')} />
        <SettingsRow icon="add-circle-outline" iconColor={colors.blue} label="Add transaction" onPress={() => navigation.navigate('AddTransaction')} last />
      </Card>

      <Card>
        <SectionHeader title="About Spendly" />
        <Text style={typography.caption}>{APP_INFO.description}</Text>
        <Text style={[typography.small, styles.version]}>Version {APP_INFO.version}</Text>
      </Card>
    </ScreenContainer>
  );
}

function SummaryItem({ label, value, color }) {
  return (
    <View style={styles.summaryItem}>
      <View style={[styles.summaryDot, { backgroundColor: color }]} />
      <Text style={typography.caption}>{label}</Text>
      <Text style={styles.summaryValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  userCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  userInfo: { flex: 1, gap: 2 },
  userStats: { flexDirection: 'row', gap: 4, marginTop: spacing.xs },
  userStat: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  summaryItem: {
    width: '48.5%',
    backgroundColor: colors.surfaceLight,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 4,
  },
  summaryDot: { width: 8, height: 8, borderRadius: 4 },
  summaryValue: { color: colors.text, fontSize: 17, fontWeight: '800' },
  hint: { marginTop: -spacing.sm, marginBottom: spacing.md },
  previewRow: { flexDirection: 'row', gap: spacing.sm },
  previewItem: { flex: 1, backgroundColor: colors.surfaceLight, borderRadius: radius.md, padding: spacing.md, gap: 4 },
  previewValue: { color: colors.text, fontWeight: '800', fontSize: 16 },
  updated: { marginTop: spacing.md },
  button: { marginTop: spacing.md },
  themeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', width: 52, gap: 4 },
  swatch: { width: 24, height: 24, borderRadius: 7, borderWidth: 1, borderColor: colors.border },
  version: { marginTop: spacing.md },
});
