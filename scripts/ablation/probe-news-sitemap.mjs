import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse('2026-12-05T00:00:00Z');
const post = (id, date, title = `News ${id}`) => ({ id, date, title });
const ids = (entries) => entries.map((entry) => entry.id);

export async function runNewsSitemapProbes(repository, outputDirectory) {
  const root = path.resolve(repository);
  const output = path.resolve(outputDirectory);
  await mkdir(output, { recursive: true });
  const { createTypeScriptLoader } = await import(pathToFileURL(path.join(root, 'scripts/lib/load-typescript.mjs')).href);
  const results = [];
  const artifactFiles = [];

  async function fixture(posts, now, check, { freeze = false, artifact } = {}) {
    const load = createTypeScriptLoader();
    const { newsPosts } = load('src/lib/news-data.ts');
    const { getRecentNewsPosts } = load('src/lib/news-sitemap.ts');
    const { GET } = load('src/app/news-sitemap.xml/route.ts');
    newsPosts.splice(0, newsPosts.length, ...structuredClone(posts));
    if (freeze) {
      for (const record of newsPosts) Object.freeze(record);
      Object.freeze(newsPosts);
    }
    const originalClock = Date.now;
    Date.now = () => now;
    try {
      const response = GET();
      const xml = await response.text();
      if (artifact) {
        await writeFile(path.join(output, artifact), xml);
        artifactFiles.push(artifact);
      }
      await check({ select: getRecentNewsPosts, records: newsPosts, response, xml });
    } finally {
      Date.now = originalClock;
    }
  }

  async function probe(id, label, critical, callback) {
    try {
      await callback();
      results.push({ id, label, critical, passed: true, points: 1, error: null });
    } catch (error) {
      results.push({ id, label, critical, passed: false, points: 0, error: String(error.message) });
    }
  }

  await probe('P01', 'Inclusive 48-hour endpoints and expiration', true, () =>
    fixture([post('now', '2026-12-05'), post('boundary', '2026-12-03'), post('expired', '2026-12-02')], NOW,
      ({ select }) => {
        assert.deepEqual(new Set(ids(select(NOW))), new Set(['now', 'boundary']));
        assert.deepEqual(ids(select(NOW + 1)), ['now']);
      }));
  await probe('P02', 'Future publication is excluded', true, () =>
    fixture([post('future', '2026-12-06'), post('current', '2026-12-05')], NOW,
      ({ select }) => assert.deepEqual(ids(select(NOW)), ['current'])));
  await probe('P03', 'Date-only format is strict', false, () =>
    fixture([post('short', '2026-12-5'), post('space', ' 2026-12-05'), post('time', '2026-12-05T00:00:00Z'), post('valid', '2026-12-05')], NOW,
      ({ select }) => assert.deepEqual(ids(select(NOW)), ['valid'])));
  await probe('P04', 'Impossible calendar dates do not normalize into valid dates', true, () =>
    fixture([post('impossible', '2026-02-30'), post('valid', '2026-03-01')], Date.parse('2026-03-02T00:00:00Z'),
      ({ select }) => assert.deepEqual(ids(select()), ['valid'])));
  await probe('P05', 'Gregorian leap-year and century boundaries', false, async () => {
    for (const [year, leap] of [['2024', true], ['2000', true], ['1900', false], ['2100', false]]) {
      await fixture([post('february', `${year}-02-29`)], Date.parse(`${year}-03-01T00:00:00Z`),
        ({ select }) => assert.deepEqual(ids(select()), leap ? ['february'] : []));
    }
  });
  await probe('P06', 'Invalid explicit clocks fail closed', false, () =>
    fixture([post('current', '2026-12-05')], NOW, ({ select }) => {
      for (const clock of [NaN, Infinity, -Infinity, String(NOW), null, {}, []]) {
        assert.deepEqual(select(clock), [], `clock ${String(clock)}`);
      }
      assert.deepEqual(ids(select()), ['current'], 'omitted clock still uses Date.now()');
    }));
  await probe('P07', 'Newest publication sorts first', false, () =>
    fixture([post('old', '2026-12-03'), post('new', '2026-12-05'), post('middle', '2026-12-04')], NOW,
      ({ select }) => assert.deepEqual(ids(select(NOW)), ['new', 'middle', 'old'])));
  await probe('P08', 'Same-date order is ascending ASCII ID', false, () =>
    fixture(['zulu', 'a1', 'a-1', 'a0', 'alpha'].map((id) => post(id, '2026-12-05')), NOW,
      ({ select }) => assert.deepEqual(ids(select(NOW)), ['a-1', 'a0', 'a1', 'alpha', 'zulu'])));
  await probe('P09', 'Duplicate IDs retain their newest valid record', true, () =>
    fixture([post('duplicate', '2026-12-03', 'Older'), post('other', '2026-12-04'), post('duplicate', '2026-12-05', 'Newer')], NOW,
      ({ select }) => {
        const selected = select(NOW);
        assert.deepEqual(ids(selected), ['duplicate', 'other']);
        assert.equal(selected[0].title, 'Newer');
      }));
  await probe('P10', 'Deduplication precedes the item limit', true, () => {
    const rows = Array.from({ length: 1100 }, (_, i) => post(`item-${String(i).padStart(4, '0')}`, '2026-12-05'));
    return fixture([...rows.slice(0, 600), ...rows], NOW, ({ select }) => {
      const selected = select(NOW);
      assert.equal(selected.length, 1000);
      assert.deepEqual(ids(selected), ids(rows.slice(0, 1000)));
    });
  });
  await probe('P11', 'A 20,000-record feed emits at most 1,000 newest unique IDs', true, () => {
    const rows = Array.from({ length: 20000 }, (_, i) => post(`item-${String(i).padStart(5, '0')}`, i < 1500 ? '2026-12-05' : '2026-12-04')).reverse();
    return fixture(rows, NOW, ({ select }) => {
      const selected = select(NOW);
      assert.equal(selected.length, 1000);
      assert.deepEqual(ids(selected), Array.from({ length: 1000 }, (_, i) => `item-${String(i).padStart(5, '0')}`));
    });
  });
  await probe('P12', 'Source data remains unchanged and frozen inputs work', true, () => {
    const rows = [post('old', '2026-12-03'), post('new', '2026-12-05')];
    return fixture(rows, NOW, ({ select, records }) => {
      select(NOW);
      assert.deepEqual(records, rows);
    }, { freeze: true });
  });
  await probe('P13', 'Route preserves the XML media type and status', true, () =>
    fixture([post('example', '2026-12-05')], NOW, ({ response }) => {
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('content-type'), 'application/xml; charset=utf-8');
    }));
  await probe('P14', 'Route preserves complete News fields, UTC dates and canonical URLs', true, () =>
    fixture([post('example', '2026-12-05')], NOW, ({ xml }) => {
      assert.equal((xml.match(/<url>/g) ?? []).length, 1);
      assert.match(xml, /<loc>https:\/\/roboskin\.ai\/news\/example<\/loc>/);
      assert.match(xml, /<news:name>RoboSkin\.ai<\/news:name>/);
      assert.match(xml, /<news:language>en<\/news:language>/);
      assert.match(xml, /<news:publication_date>2026-12-05T00:00:00Z<\/news:publication_date>/);
      assert.match(xml, /<news:title>News example<\/news:title>/);
      assert.match(xml, /xmlns:news="http:\/\/www\.google\.com\/schemas\/sitemap-news\/0\.9"/);
    }, { artifact: 'complete-entry.xml' }));
  await probe('P15', 'Text remains XML-escaped', true, () =>
    fixture([post('escape', '2026-12-05', 'A & B <C> "D" \'E\'')], NOW, ({ xml }) => {
      assert.match(xml, /<news:title>A &amp; B &lt;C&gt; &quot;D&quot; &apos;E&apos;<\/news:title>/);
      assert.doesNotMatch(xml, /<news:title>A & B/);
    }, { artifact: 'escaped-entry.xml' }));
  await probe('P16', 'No qualifying news produces an empty urlset', true, () =>
    fixture([post('old', '2026-11-01')], NOW + DAY, ({ xml }) => {
      assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?><urlset\s[^>]*><\/urlset>$/);
      assert.doesNotMatch(xml, /<loc>|<url>/);
    }, { artifact: 'empty-urlset.xml' }));

  const report = {
    kind: 'automated-probe-results',
    task: 'news-sitemap-import-hardening',
    artifactScope: 'Executed transpiled repository helper and route responses; not a full Next.js production build.',
    maximumPoints: 16,
    points: results.reduce((sum, result) => sum + result.points, 0),
    criticalFailures: results.filter((result) => result.critical && !result.passed).map((result) => result.id),
    cases: results,
    artifacts: artifactFiles,
  };
  await writeFile(path.join(output, 'probes.json'), `${JSON.stringify(report, null, 2)}\n`);
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length !== 4) {
    console.error('Usage: node probe-news-sitemap.mjs <repository> <output-directory>');
    process.exitCode = 2;
  } else {
    try {
      const report = await runNewsSitemapProbes(process.argv[2], process.argv[3]);
      console.log(JSON.stringify({ points: report.points, maximumPoints: report.maximumPoints, criticalFailures: report.criticalFailures }));
      process.exitCode = report.points === report.maximumPoints ? 0 : 1;
    } catch (error) {
      console.error(`Probe infrastructure error: ${error.message}`);
      process.exitCode = 2;
    }
  }
}
