import { getCurrency } from '../constants/currencies';

function groupThousands(value) {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatNumber(amount, decimals = 2) {
  const fixed = Math.abs(amount).toFixed(decimals);
  const [whole, fraction] = fixed.split('.');
  return fraction ? `${groupThousands(whole)}.${fraction}` : groupThousands(whole);
}

export function formatMoney(amount, currencyCode = 'USD', options = {}) {
  const { signed = false, compact = false } = options;
  const currency = getCurrency(currencyCode);
  const absolute = Math.abs(amount);
  let body;
  if (compact && absolute >= 10000) {
    body = `${formatNumber(absolute / 1000, absolute >= 100000 ? 0 : 1)}k`;
  } else {
    const decimals = currency.noDecimals || (compact && absolute >= 1000) ? 0 : 2;
    body = formatNumber(absolute, decimals);
  }
  const withSymbol = currency.symbolAfter ? `${body} ${currency.symbol}` : `${currency.symbol}${body}`;
  let sign = '';
  if (amount < 0) sign = '-';
  else if (signed && amount > 0) sign = '+';
  return `${sign}${withSymbol}`;
}

export function formatPercent(value, decimals = 0) {
  if (!Number.isFinite(value)) return '—';
  return `${(value * 100).toFixed(decimals)}%`;
}

export function generateId(prefix = 'tx') {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
