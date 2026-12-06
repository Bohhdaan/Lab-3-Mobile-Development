import { addMonths, currentMonthKey, getMonthRange, todayKey } from './dates';

function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const RECURRING = [
  { day: 1, type: 'income', category: 'salary', description: 'Monthly salary', amount: 4200, spread: 0 },
  { day: 3, type: 'expense', category: 'bills', description: 'Apartment rent', amount: 1150, spread: 0 },
  { day: 8, type: 'expense', category: 'bills', description: 'Electricity & water', amount: 85, spread: 30 },
  { day: 10, type: 'expense', category: 'bills', description: 'Internet & mobile plan', amount: 48, spread: 0 },
  { day: 12, type: 'expense', category: 'entertainment', description: 'Music streaming', amount: 10.99, spread: 0 },
  { day: 15, type: 'expense', category: 'entertainment', description: 'Movie streaming', amount: 15.49, spread: 0 },
  { day: 5, type: 'expense', category: 'health', description: 'Gym membership', amount: 39, spread: 0 },
  { day: 20, type: 'expense', category: 'education', description: 'Online course subscription', amount: 29, spread: 0 },
];

const VARIABLE = [
  { category: 'food', perMonth: 9, min: 18, max: 95, descriptions: ['Weekly groceries', 'Supermarket', 'Farmers market', 'Bakery & coffee'] },
  { category: 'food', perMonth: 6, min: 9, max: 48, descriptions: ['Lunch with colleagues', 'Pizza night', 'Sushi dinner', 'Coffee shop', 'Food delivery'] },
  { category: 'transport', perMonth: 6, min: 6, max: 42, descriptions: ['Taxi ride', 'Fuel', 'Public transport ticket', 'Parking'] },
  { category: 'shopping', perMonth: 3, min: 25, max: 180, descriptions: ['New sneakers', 'Clothing store', 'Home goods', 'Electronics accessories', 'Books'] },
  { category: 'entertainment', perMonth: 2, min: 15, max: 70, descriptions: ['Cinema tickets', 'Concert tickets', 'Bowling with friends', 'Video game'] },
  { category: 'health', perMonth: 1, min: 12, max: 80, descriptions: ['Pharmacy', 'Dental check-up', 'Vitamins'] },
  { category: 'other', perMonth: 1, min: 10, max: 60, descriptions: ['Gift for a friend', 'Haircut', 'Charity donation'] },
];

const OCCASIONAL = [
  { monthsAgo: 0, day: 18, type: 'income', category: 'freelance', description: 'Landing page project', amount: 650 },
  { monthsAgo: 1, day: 22, type: 'income', category: 'freelance', description: 'Mobile UI design', amount: 480 },
  { monthsAgo: 3, day: 14, type: 'income', category: 'freelance', description: 'Logo design', amount: 320 },
  { monthsAgo: 5, day: 9, type: 'income', category: 'business', description: 'Online store sales', amount: 540 },
  { monthsAgo: 2, day: 27, type: 'income', category: 'gifts', description: 'Birthday gift', amount: 150 },
  { monthsAgo: 0, day: 24, type: 'expense', category: 'travel', description: 'Weekend trip – train tickets', amount: 96 },
  { monthsAgo: 4, day: 6, type: 'expense', category: 'travel', description: 'Summer vacation flights', amount: 420 },
  { monthsAgo: 4, day: 7, type: 'expense', category: 'travel', description: 'Hotel booking', amount: 560 },
  { monthsAgo: 7, day: 16, type: 'expense', category: 'travel', description: 'Ski weekend', amount: 310 },
  { monthsAgo: 1, day: 11, type: 'expense', category: 'shopping', description: 'Winter jacket', amount: 189 },
  { monthsAgo: 6, day: 2, type: 'expense', category: 'education', description: 'Textbooks for semester', amount: 85 },
  { monthsAgo: 9, day: 19, type: 'income', category: 'other_income', description: 'Tax refund', amount: 270 },
];

const roundAmount = (value) => Math.round(value * 100) / 100;

export function createSampleTransactions(monthsBack = 12) {
  const random = createRandom(20241001);
  const today = todayKey();
  const thisMonth = currentMonthKey();
  const transactions = [];
  let counter = 0;

  const push = (monthKey, day, entry) => {
    const { days } = getMonthRange(monthKey);
    const date = `${monthKey}-${String(Math.min(day, days)).padStart(2, '0')}`;
    if (date > today) return;
    counter += 1;
    const hour = 8 + Math.floor(random() * 12);
    transactions.push({
      id: `demo_${counter}`,
      type: entry.type,
      category: entry.category,
      description: entry.description,
      amount: roundAmount(entry.amount),
      date,
      createdAt: `${date}T${String(hour).padStart(2, '0')}:${String(Math.floor(random() * 60)).padStart(2, '0')}:00.000Z`,
      note: entry.note || '',
    });
  };

  for (let monthsAgo = monthsBack - 1; monthsAgo >= 0; monthsAgo -= 1) {
    const monthKey = addMonths(thisMonth, -monthsAgo);
    const { days } = getMonthRange(monthKey);

    RECURRING.forEach((item) => {
      push(monthKey, item.day, { ...item, amount: item.amount + random() * item.spread });
    });

    VARIABLE.forEach((group) => {
      const count = Math.max(1, Math.round(group.perMonth * (0.75 + random() * 0.5)));
      for (let index = 0; index < count; index += 1) {
        push(monthKey, 1 + Math.floor(random() * days), {
          type: 'expense',
          category: group.category,
          description: group.descriptions[Math.floor(random() * group.descriptions.length)],
          amount: group.min + random() * (group.max - group.min),
        });
      }
    });
  }

  OCCASIONAL.forEach((item) => {
    if (item.monthsAgo < monthsBack) push(addMonths(thisMonth, -item.monthsAgo), item.day, item);
  });

  return transactions.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export const DEFAULT_MONTHLY_BUDGET = 2900;

export const DEFAULT_CATEGORY_BUDGETS = {
  food: 700,
  transport: 160,
  shopping: 300,
  bills: 1350,
  entertainment: 120,
  health: 110,
  education: 60,
  travel: 150,
  other: 60,
};
