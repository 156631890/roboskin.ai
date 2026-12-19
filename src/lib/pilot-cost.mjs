// All values in USD. A blank field means unknown, including on quote-only systems.
import { quoteCents } from './quote.mjs';
export function pilotCost(months, units, upfront, recurring, fixed) {
  if (!/^(?:[1-9]|[1-9]\d|1[01]\d|120)$/.test(months) || !/^[1-9]\d{0,2}$/.test(units)) return null;
  const purchase = quoteCents(units,upfront,fixed);
  const monthly = quoteCents(units,recurring,'0');
  if (purchase === null || monthly === null || !purchase && !monthly) return null;
  const total = purchase + monthly * Number(months);
  return Number.isSafeInteger(total) ? total : null;
}

export function startingQuote(row) {
  return {
    key: row.key,
    upfront: row.basis === 'monthly' ? '0' : String(row.usd ?? ''),
    recurring: row.basis === 'monthly' ? String(row.usd) : '0',
    fixed: '',
  };
}

export function shortlistCsv(rows) {
  function cell(s) { return '"' + (/^[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"','""') + '"'; }
  const records = rows.map(row => [row.name, row.group, row.product, row.evidence, row.request, row.source]);
  return [['Company','Role','Product','First-party description','Evidence to request','Source'], ...records]
    .map(line => line.map(cell).join(',')).join('\r\n') + '\r\n';
}
