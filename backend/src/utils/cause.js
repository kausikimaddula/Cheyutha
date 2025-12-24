function normalizeCause(cause) {
  if (!cause) return null;

  const value = String(cause).trim().toUpperCase();
  if (value === 'CHILDREN HEALTHCARE' || value === 'CHILDREN_HEALTHCARE') {
    return 'CHILDREN_HEALTHCARE';
  }
  if (value === 'FOOD DONATION' || value === 'FOOD_DONATION') {
    return 'FOOD_DONATION';
  }
  return null;
}

function causeLabel(cause) {
  if (cause === 'CHILDREN_HEALTHCARE') return 'Children Healthcare';
  if (cause === 'FOOD_DONATION') return 'Food Donation';
  return 'Unknown';
}

module.exports = { normalizeCause, causeLabel };
