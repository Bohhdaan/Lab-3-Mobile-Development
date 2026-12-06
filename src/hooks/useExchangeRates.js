import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchExchangeRates } from '../redux/slices/ratesSlice';
import { selectCurrency, selectRates } from '../redux/selectors';

export default function useExchangeRates() {
  const dispatch = useDispatch();
  const currency = useSelector(selectCurrency);
  const rates = useSelector(selectRates);

  const refresh = useCallback(() => dispatch(fetchExchangeRates(currency)), [dispatch, currency]);

  useEffect(() => {
    const outdated = rates.base !== currency;
    if (rates.status !== 'loading' && (rates.status === 'idle' || (outdated && rates.status !== 'failed'))) {
      refresh();
    }
  }, [currency, rates.base, rates.status, refresh]);

  return { ...rates, currency, refresh, isStale: rates.base !== currency };
}
