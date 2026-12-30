// Enter elapsed milliseconds from one clock. Subtract integer microseconds
// so 6.667 ms and 6.666 ms retain their distinction after differencing.
export function intervals(raw) {
  if (!raw.trim()) return { error: 'Enter at least two timestamps in milliseconds.' };
  const fields = raw.trim().split(/\r\n?|\n|,/).map(s => s.trim());
  if (fields.length < 2 || fields.length > 2000) {
    return { error: 'Use 2 to 2,000 timestamps from one stream.' };
  }
  const gaps = [];
  let first = 0;
  let last = 0;
  for (const [i, value] of fields.entries()) {
    if (!/^\d{1,9}(?:\.\d{1,3})?$/.test(value)) {
      return { error: `Check timestamp ${i + 1}. Use elapsed milliseconds below 1 billion with up to three decimal places. Leave no empty entries.` };
    }
    const current = Math.round(Number(value) * 1000);
    if (i && current <= last) {
      return { error: `Timestamp ${i + 1} ${current === last ? 'repeats the preceding timestamp' : 'goes backwards'}. Check the clock and original row order.` };
    }
    if (i) gaps.push(current - last);
    else first = current;
    last = current;
  }
  const sorted = gaps.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const max = sorted[sorted.length - 1];
  return {
    count: fields.length,
    span: (last - first) / 1000,
    median: median / 1000,
    longest: max / 1000,
    after: gaps.indexOf(max) + 1,
    hz: gaps.length * 1e6 / (last - first),
  };
}

export function loadComparison(mass, limitKg) {
  if (!/^\d{1,5}(?:\.\d{1,3})?$/.test(mass) || Number(mass) <= 0) return null;
  const delta = Math.round(Number(mass) * 1000) - Math.round(limitKg * 1000);
  if (delta === 0) return 'At the listed figure';
  return `${Math.abs(delta) / 1000} kg ${delta > 0 ? 'above' : 'below'}`;
}
