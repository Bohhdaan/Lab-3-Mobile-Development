import { MAX_AMOUNT } from '../constants/app';

export function sanitizeAmountInput(text) {
  const normalized = text.replace(',', '.').replace(/[^0-9.]/g, '');
  const [whole, ...rest] = normalized.split('.');
  if (rest.length === 0) return whole.replace(/^0+(?=\d)/, '');
  return `${whole.replace(/^0+(?=\d)/, '') || '0'}.${rest.join('').slice(0, 2)}`;
}

export function validateAmount(text) {
  if (!text || !text.trim()) return 'Enter an amount';
  const value = Number(text);
  if (!Number.isFinite(value)) return 'Amount must be a number';
  if (value <= 0) return 'Amount must be greater than zero';
  if (value > MAX_AMOUNT) return 'Amount is too large';
  return null;
}

export function validateTransaction({ amount, category, description }) {
  const errors = {};
  const amountError = validateAmount(amount);
  if (amountError) errors.amount = amountError;
  if (!category) errors.category = 'Choose a category';
  if (description && description.trim().length > 60) errors.description = 'Description is too long';
  return errors;
}
