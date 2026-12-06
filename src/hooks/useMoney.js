import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrency } from '../redux/selectors';
import { formatMoney } from '../utils/format';

export default function useMoney() {
  const currency = useSelector(selectCurrency);
  return useCallback((amount, options) => formatMoney(amount, currency, options), [currency]);
}
