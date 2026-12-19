'use client';

import { useState } from 'react';
import { quoteCents } from '@/lib/quote.mjs';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const fields = ['Quantity', 'Unit price', 'All other costs'];
const blank = () => [['1', '', ''], ['1', '', '']];

export default function QuoteComparison() {
  const [quotes, setQuotes] = useState(blank);
  const [a, b] = quotes.map(([quantity, price, other]) => quoteCents(quantity, price, other));
  return (
    <details className="mt-5 rounded-lg border border-white/20 bg-black/20 px-5 py-4">
      <summary className="cursor-pointer font-semibold text-[#ffd5c5]">Compare two hardware quotes in USD</summary>
      <p className="mt-3 max-w-3xl text-sm text-soft">For the same working setup, multiply quantity by unit price and add the total for accessories, setup, freight and taxes once. Use 0 for a confirmed zero. Leave unknowns blank. Values stay in this tab.</p>
      <div className="my-4 grid gap-4 md:grid-cols-2">
        {quotes.map((row, index) => (
          <fieldset key={index} className="min-w-0 border-t border-white/20">
            <legend className="pr-3 font-semibold text-white">Quote {index ? 'B' : 'A'}</legend>
            {row.map((value, col) => (
              <label key={col} className="mt-2 grid grid-cols-2 items-center gap-2 text-sm text-soft">
                {fields[col]}
                <input className="min-w-0 rounded-md border border-white/25 bg-[#10151b] px-3 py-2 text-white" value={value}
                  inputMode={col ? 'decimal' : 'numeric'} maxLength={col ? 11 : 5} autoComplete="off"
                  onChange={e => {
                    const next = e.target.value;
                    setQuotes(old => old.map((r, i) => i !== index ? r : r.map((v, j) => j === col ? next : v)));
                  }} />
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <output className="text-sm font-semibold text-white" aria-live="polite">
          {a === null || b === null ? 'Enter positive whole quantities and USD amounts with up to two decimal places, without commas.'
            : 'A ' + usd.format(a / 100) + ' · B ' + usd.format(b / 100) + ' · ' +
              (a === b ? 'Equal totals' : (a < b ? 'A' : 'B') + ' costs ' + usd.format(Math.abs(a - b) / 100) + ' less')}
        </output>
        <button className="text-sm text-soft underline" type="button" onClick={() => setQuotes(blank())}>Reset quotes</button>
      </div>
    </details>
  );
}
