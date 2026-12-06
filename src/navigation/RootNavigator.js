import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MainTabs from './MainTabs';
import AddTransactionScreen from '../screens/AddTransactionScreen';
import TransactionDetailsScreen from '../screens/TransactionDetailsScreen';
import CategoryDetailsScreen from '../screens/CategoryDetailsScreen';
import EditBudgetScreen from '../screens/EditBudgetScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ExchangeRatesScreen from '../screens/ExchangeRatesScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator();

const stackScreenOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: '700' },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal',
  contentStyle: { backgroundColor: colors.background },
};

export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="AddTransaction"
        component={AddTransactionScreen}
        options={({ route }) => ({
          title: route.params?.transactionId ? 'Edit Transaction' : 'Add Transaction',
          presentation: 'modal',
        })}
      />
      <Stack.Screen name="TransactionDetails" component={TransactionDetailsScreen} options={{ title: 'Transaction' }} />
      <Stack.Screen name="CategoryDetails" component={CategoryDetailsScreen} options={{ title: 'Category' }} />
      <Stack.Screen name="EditBudget" component={EditBudgetScreen} options={{ title: 'Edit Budget' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name="ExchangeRates" component={ExchangeRatesScreen} options={{ title: 'Exchange Rates' }} />
    </Stack.Navigator>
  );
}
