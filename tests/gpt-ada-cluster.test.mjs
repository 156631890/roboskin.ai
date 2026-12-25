import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { newsPosts } from '../src/lib/news-data.ts';

const ids = ['gpt-ada-physical-ai-robotics','gpt-ada-robotics-demos','gpt-ada-robotics-benchmarks','gpt-ada-vs-vla-models'];
const records = ids.map(id => newsPosts.find(p => p.id === id));
test('GPT-Ada cluster preserves the original entry and each explainer maps to a unique title and visible internal links', () => {
  assert.equal(records[0].date,'2026-12-21');
  assert.equal(records[0].seoTitle,'GPT-Ada and Physical AI: What the Robot Demos Show');
  assert.equal(new Set(records.map(r=>r.seoTitle)).size,4);
  for(const r of records) {
    assert.equal(newsPosts.filter(p=>p.id===r.id).length,1);
    assert.ok(existsSync('public'+r.image));
    assert.ok(r.content.startsWith('# '+r.title+'\n'));
    for(const id of ids.filter(id=>id!==r.id)) assert.ok(r.content.includes('(/news/'+id+')'),r.id+' does not link '+id);
    assert.ok(r.content.includes('(/news/'+r.id+'#newsletter)'), r.id+' needs a same-article newsletter target');
    assert.ok(!r.content.includes('(/#newsletter)'));
    assert.ok(r.content.includes('(/weekly-reports)'));
  }
});
test('benchmark citation retains reward, simulation harness, and practice conditions without presenting them as equivalent', () => {
  const b = records[2].content;
  for(const val of ['0.785256','83.1','69.1','60.8%','58.4','not the number of completely successful attempts','no practice','Open-RUA']) assert.ok(b.includes(val),val);
  const csv = readFileSync('public/resources/gpt-ada-robotics-benchmark-evidence.csv','utf8');
  assert.equal(csv.trim().split(/\r?\n/).length,6);
  for(const val of ['0.785256','83.1','69.1','60.8%','58.4','not reproduced by RoboSkin']) assert.ok(csv.includes(val),val);
  assert.ok(records[1].content.includes('47 of 59'));
  assert.ok(records[1].content.includes('12 missed notes out of 59'));
  assert.ok(records[3].content.includes('no general public endpoint'));
});

test('GPT-Ada benchmark preserves the release snapshot and distinguishes the dated public unranked entry', () => {
  const post = records[2];
  assert.equal(post.date, '2026-12-23');
  assert.equal(post.sourceDate, '2026-12-21');
  assert.ok(post.content.includes('Public leaderboard check, December 25, 2026'));
  assert.ok(post.content.includes('58.40 but marks it unranked'));
  assert.ok(post.content.includes('HexaShell (54.08)'));
  assert.ok(post.content.includes('not a matched comparison'));
  assert.ok(post.sources.some(source => source.url === 'https://robocoliseum.ai/#robocoliseum'));
});
