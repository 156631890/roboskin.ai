// All values in USD. A blank field means unknown, including on quote-only systems.
import { quoteCents } from './quote.mjs';
export function pilotCost(months, units, upfront, recurring, fixed, extrasPerRobot = '0') {
  if (!/^(?:[1-9]|[1-9]\d|1[01]\d|120)$/.test(months) || !/^[1-9]\d{0,2}$/.test(units)) return null;
  const purchase = quoteCents(units,upfront,fixed);
  const monthly = quoteCents(units,recurring,'0');
  const options = quoteCents(units, extrasPerRobot, '0');
  if (purchase === null || monthly === null || options === null) return null;
  if (quoteCents('1', upfront, recurring) === 0) return null;
  const total = purchase + monthly * Number(months) + options;
  return Number.isSafeInteger(total) ? total : null;
}

export function startingQuote(row) {
  return {
    key: row.key,
    upfront: row.basis === 'monthly' ? '0' : String(row.usd ?? ''),
    recurring: row.basis === 'monthly' ? String(row.usd) : '0',
    fixed: '',
    extrasPerRobot: '',
  };
}

// Amounts must pass the same checks as the displayed totals before export.
export function budgetCsv(prices, options, units, months, reviewed) {
  const records = [];
  for (const option of options) {
    const row = prices.find(r => r.key === option.key);
    const cost = pilotCost(months, units, option.upfront, option.recurring, option.fixed, option.extrasPerRobot);
    if (!row || option.extrasPerRobot === undefined || cost === null) return null;
    records.push([row.name, row.basis, row.usd ?? '', units, months, option.upfront,
      option.extrasPerRobot, option.recurring, option.fixed, (cost / 100).toFixed(2), reviewed, row.source]);
  }
  return [['Edition', 'Listing basis', 'Listed USD', 'Robots', 'Months', 'Upfront USD per robot',
    'Options USD per robot', 'Monthly USD per robot', 'Project extras USD once', 'Modeled USD', 'Price review', 'Manufacturer'],
    ...records].map(row => row.map(v => '"' + String(v).replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n';
}

export function shortlistCsv(rows) {
  function cell(s) { return '"' + (/^[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"','""') + '"'; }
  const records = rows.map(row => [row.name, row.group, row.product, row.evidence, row.request, row.source]);
  return [['Company','Role','Product','First-party description','Evidence to request','Source'], ...records]
    .map(line => line.map(cell).join(',')).join('\r\n') + '\r\n';
}
