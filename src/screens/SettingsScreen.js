import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import SettingsRow from '../components/SettingsRow';
import { setCurrency, setUserName, toggleBudgetWarnings, toggleNotification } from '../redux/slices/settingsSlice';
import { showToast } from '../redux/slices/uiSlice';
import { resetDemoData } from '../redux/actions';
import { selectMonthlyBudget, selectSettings, selectTransactions } from '../redux/selectors';
import { CURRENCIES } from '../constants/currencies';
import { APP_INFO } from '../constants/app';
import useMoney from '../hooks/useMoney';
import { colors, spacing, typography } from '../theme';

function SectionTitle({ children }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export default function SettingsScreen({ navigation }) {
  const dispatch = useDispatch();
  const money = useMoney();
  const settings = useSelector(selectSettings);
  const monthlyBudget = useSelector(selectMonthlyBudget);
  const transactionCount = useSelector(selectTransactions).length;
  const [name, setName] = useState(settings.userName);

  const saveName = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setName(settings.userName);
      return;
    }
    if (trimmed !== settings.userName) {
      dispatch(setUserName(trimmed));
      dispatch(showToast('Name updated'));
    }
  };

  const confirmReset = () => {
    Alert.alert(
      'Reset demo data',
      'All your transactions, budgets and preferences will be replaced with the sample data. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            dispatch(resetDemoData());
            dispatch(showToast('Demo data restored', 'info'));
            navigation.navigate('MainTabs', { screen: 'Home' });
          },
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <SectionTitle>PROFILE</SectionTitle>
      <Card>
        <Text style={typography.caption}>Display name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          onEndEditing={saveName}
          onSubmitEditing={saveName}
          style={styles.input}
          placeholder="Your name"
          placeholderTextColor={colors.textMuted}
          maxLength={30}
          returnKeyType="done"
        />
      </Card>

      <SectionTitle>CURRENCY</SectionTitle>
      <Card style={styles.listCard}>
        {CURRENCIES.map((currency, index) => {
          const selected = currency.code === settings.currency;
          return (
            <Pressable
              key={currency.code}
              onPress={() => dispatch(setCurrency(currency.code))}
              style={[styles.currencyRow, index < CURRENCIES.length - 1 && styles.divider]}
            >
              <Text style={styles.flag}>{currency.flag}</Text>
              <View style={styles.flex}>
                <Text style={typography.body}>{currency.name}</Text>
                <Text style={typography.small}>
                  {currency.code} · {currency.symbol}
                </Text>
              </View>
              <Ionicons
                name={selected ? 'radio-button-on' : 'radio-button-off'}
                size={22}
                color={selected ? colors.primary : colors.textMuted}
              />
            </Pressable>
          );
        })}
      </Card>
      <Card style={styles.listCard}>
        <SettingsRow
          icon="swap-horizontal"
          iconColor={colors.blue}
          label="Live exchange rates"
          onPress={() => navigation.navigate('ExchangeRates')}
          last
        />
      </Card>

      <SectionTitle>BUDGET</SectionTitle>
      <Card style={styles.listCard}>
        <SettingsRow
          icon="wallet-outline"
          iconColor={colors.primary}
          label="Monthly budget"
          value={money(monthlyBudget)}
          onPress={() => navigation.navigate('EditBudget')}
        />
        <SettingsRow
          icon="warning-outline"
          iconColor={colors.warning}
          label="Show budget warnings"
          switchValue={settings.showBudgetWarnings}
          onToggle={() => dispatch(toggleBudgetWarnings())}
          last
        />
      </Card>

      <SectionTitle>NOTIFICATIONS</SectionTitle>
      <Card style={styles.listCard}>
        <SettingsRow
          icon="notifications-outline"
          label="Budget alerts"
          switchValue={settings.notifications.budgetAlerts}
          onToggle={() => dispatch(toggleNotification('budgetAlerts'))}
        />
        <SettingsRow
          icon="calendar-outline"
          label="Weekly summary"
          switchValue={settings.notifications.weeklySummary}
          onToggle={() => dispatch(toggleNotification('weeklySummary'))}
        />
        <SettingsRow
          icon="alarm-outline"
          label="Daily reminder"
          switchValue={settings.notifications.dailyReminder}
          onToggle={() => dispatch(toggleNotification('dailyReminder'))}
          last
        />
      </Card>
      <Text style={styles.footnote}>Notification preferences are saved on this device.</Text>

      <SectionTitle>APPLICATION</SectionTitle>
      <Card style={styles.listCard}>
        <SettingsRow icon="information-circle-outline" iconColor={colors.blue} label="Version" value={APP_INFO.version} />
        <SettingsRow icon="albums-outline" iconColor={colors.blue} label="Transactions stored" value={String(transactionCount)} />
        <SettingsRow icon="globe-outline" iconColor={colors.blue} label="Rates provider" value="open.er-api.com" />
        <SettingsRow icon="phone-portrait-outline" iconColor={colors.blue} label="Storage" value="On device" last />
      </Card>

      <Card style={styles.listCard}>
        <SettingsRow icon="refresh-circle-outline" label="Reset demo data" destructive onPress={confirmReset} last />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: spacing.xl, gap: spacing.md, paddingBottom: 48, backgroundColor: colors.background, flexGrow: 1 },
  sectionTitle: { ...typography.small, marginTop: spacing.md, marginLeft: spacing.xs, letterSpacing: 0.8 },
  listCard: { paddingVertical: spacing.xs },
  input: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  currencyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  flag: { fontSize: 24 },
  footnote: { ...typography.small, marginLeft: spacing.xs, fontWeight: '500' },
});
