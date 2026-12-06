import assert from 'node:assert/strict';
import test from 'node:test';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';
import { parseCsv } from '../scripts/lib/research-index-csv.mjs';

const { serializeResearchIndexCsv, researchIndexEntries } = createTypeScriptLoader()('src/lib/research-index.ts');

test('the public research export round-trips combinations of delimiters and whitespace', () => {
  const atoms = ['', ' ', 'touch', '取样', ',', '"', '\r', '\n', '\r\n'];
  const entries = [];
  for (const left of atoms) {
    for (const right of atoms) {
      entries.push({ ...researchIndexEntries[0], title: left + right, limitations: right + left });
    }
  }
  const rows = parseCsv(serializeResearchIndexCsv(entries));
  assert.deepEqual(rows.map(({ title, limitations }) => [title, limitations]),
    entries.map(({ title, limitations }) => [title, limitations]));
  assert.deepEqual(parseCsv(serializeResearchIndexCsv([])), []);
});
