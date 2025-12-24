export function formatCause(cause) {
  if (cause === 'CHILDREN_HEALTHCARE') return 'Children Healthcare';
  if (cause === 'FOOD_DONATION') return 'Food Donation';
  return String(cause || '');
}

export function formatDateTime(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return date.toLocaleString();
}

export function within24h(isoDate) {
  const t = new Date(isoDate).getTime();
  if (Number.isNaN(t)) return false;
  return Date.now() - t <= 24 * 60 * 60 * 1000;
}
