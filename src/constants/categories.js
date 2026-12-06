export const EXPENSE_CATEGORIES = [
  { id: 'food', label: 'Food', icon: 'fast-food', color: '#F97316' },
  { id: 'transport', label: 'Transport', icon: 'car-sport', color: '#3B82F6' },
  { id: 'shopping', label: 'Shopping', icon: 'bag-handle', color: '#EC4899' },
  { id: 'bills', label: 'Bills', icon: 'receipt', color: '#EAB308' },
  { id: 'entertainment', label: 'Entertainment', icon: 'game-controller', color: '#8B5CF6' },
  { id: 'health', label: 'Health', icon: 'medkit', color: '#14B8A6' },
  { id: 'education', label: 'Education', icon: 'school', color: '#6366F1' },
  { id: 'travel', label: 'Travel', icon: 'airplane', color: '#06B6D4' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal-circle', color: '#64748B' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', label: 'Salary', icon: 'briefcase', color: '#22C55E' },
  { id: 'freelance', label: 'Freelance', icon: 'laptop', color: '#10B981' },
  { id: 'business', label: 'Business', icon: 'storefront', color: '#84CC16' },
  { id: 'gifts', label: 'Gifts', icon: 'gift', color: '#F472B6' },
  { id: 'other_income', label: 'Other', icon: 'cash', color: '#A3E635' },
];

const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function getCategory(id) {
  return ALL_CATEGORIES.find((category) => category.id === id) || EXPENSE_CATEGORIES[8];
}

export function getCategoriesByType(type) {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}
