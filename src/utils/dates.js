const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (value) => String(value).padStart(2, '0');

export function toDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseDateKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day || 1);
}

export function todayKey() {
  return toDateKey(new Date());
}

export function addDays(dateKey, days) {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function toMonthKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

export function currentMonthKey() {
  return toMonthKey(new Date());
}

export function addMonths(monthKey, months) {
  const date = parseDateKey(`${monthKey}-01`);
  date.setMonth(date.getMonth() + months);
  return toMonthKey(date);
}

export function getMonthRange(monthKey) {
  const start = parseDateKey(`${monthKey}-01`);
  const end = new Date(start.getFullYear(), start.getMonth() + 1, 0);
  return { start: toDateKey(start), end: toDateKey(end), days: end.getDate() };
}

export function formatMonthLabel(monthKey, short = false) {
  const date = parseDateKey(`${monthKey}-01`);
  const name = MONTHS[date.getMonth()];
  return short ? name.slice(0, 3) : `${name} ${date.getFullYear()}`;
}

export function formatShortDate(dateKey) {
  const date = parseDateKey(dateKey);
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}`;
}

export function formatFullDate(dateKey) {
  const date = parseDateKey(dateKey);
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatRelativeDate(dateKey) {
  const today = todayKey();
  if (dateKey === today) return 'Today';
  if (dateKey === addDays(today, -1)) return 'Yesterday';
  const date = parseDateKey(dateKey);
  const sameYear = date.getFullYear() === new Date().getFullYear();
  const base = `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}`;
  return sameYear ? base : `${base} ${date.getFullYear()}`;
}

export function weekdayShort(dateKey) {
  return WEEKDAYS[parseDateKey(dateKey).getDay()];
}

export function getPeriodRange(period, offset = 0) {
  const today = todayKey();
  if (period === 'week') {
    const end = addDays(today, offset * 7);
    const start = addDays(end, -6);
    return { start, end, label: `${formatShortDate(start)} – ${formatShortDate(end)}` };
  }
  if (period === 'year') {
    const year = new Date().getFullYear() + offset;
    return { start: `${year}-01-01`, end: `${year}-12-31`, label: String(year) };
  }
  const monthKey = addMonths(currentMonthKey(), offset);
  const { start, end } = getMonthRange(monthKey);
  return { start, end, label: formatMonthLabel(monthKey) };
}

export function formatTimestamp(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return `${formatShortDate(toDateKey(date))} ${date.getFullYear()}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
