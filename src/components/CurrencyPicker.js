import { ScrollView, StyleSheet } from 'react-native';
import Chip from './Chip';
import { CURRENCIES } from '../constants/currencies';
import { spacing } from '../theme';

export default function CurrencyPicker({ value, onChange }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {CURRENCIES.map((currency) => (
        <Chip
          key={currency.code}
          label={`${currency.flag} ${currency.code}`}
          selected={currency.code === value}
          onPress={() => onChange(currency.code)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm },
});
