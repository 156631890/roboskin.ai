// All calculations use integer cents. Empty inputs remain unknown.
export function quoteCents(units, unit, extras) {
  if (!/^[1-9]\d{0,4}$/.test(units)) return null;
  function cents(value) {
    if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(value)) return null;
    const [whole, fraction = ''] = value.split('.');
    return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  }
  const price = cents(unit), overhead = cents(extras);
  return price === null || overhead === null ? null : Number(units) * price + overhead;
}

export function selectedQuestion(hash, entries) {
  return entries.find(row => hash === '#inquiry-' + row.id)?.researchQuestion ?? '';
}
