import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';
const {locateFrame,locateRow,report} = createTypeScriptLoader()('src/lib/episode-position.ts');
test('reconcile every global index and both offsets with the published mapping',()=>{
  const csv=readFileSync('public/tutorials/lerobot-row-map/episode-index.csv','utf8').trimEnd().split(/\r?\n/).slice(1).map(line=>line.split(',').map(Number));
  assert.equal(csv.length,102);
  let cursor=0,files=0,offsets=0;
  for (const [i,a,b,len,lc,lf,lo,pc,pf,po,fps]of csv) {
    assert.equal(a,cursor);assert.equal(b-a,len);assert.equal(fps,30);
    assert.equal(lc,0);assert.equal(pc,0);
    files+=Number(lf!==pf);offsets+=Number(lo!==po);
    for(let n=0;n<len;n++){
      const r=locateFrame(String(i),String(n)),back=locateRow(String(cursor));
      assert.equal(r.row,cursor++);
      assert.equal(back.span.episode,i);assert.equal(back.frame,n);
      assert.equal(back.terminal,n===len-1);
      assert.equal(r.cameras[0].file,lf);assert.equal(r.cameras[1].file,pf);
      assert.equal(r.cameras[0].seconds,(lo+n)/30);
      assert.equal(r.cameras[1].seconds,(po+n)/30);
    }
    assert.equal(locateFrame(String(i),String(len)),null);
  }
  assert.equal(cursor,39693);assert.equal(report.rows,cursor);
  assert.equal(files,29);assert.equal(offsets,84);
  assert.equal(report.differentFiles,files);assert.equal(report.differentOffsets,offsets);
});
test('camera paths change independently, and exclusive ends switch episodes',()=>{
  const a=locateRow('444'),b=locateRow('445');
  assert.equal(a.frame,444);assert.equal(a.terminal,true);assert.equal(b.frame,0);
  assert.equal(b.span.episode,1);assert.equal(b.localSeconds,0);
  const r=locateFrame('62','0');
  assert.equal(r.row,23741);
  assert.equal(r.cameras[0].path,'videos/observation.images.laptop/chunk-000/file-002.mp4');
  assert.equal(r.cameras[1].path,'videos/observation.images.phone/chunk-000/file-003.mp4');
  assert.deepEqual(r.cameras.map(c=>c.seconds.toFixed(3)),['234.433','46.167']);
  assert.equal(locateRow('39692').terminal,true);
  for(const arg of ['','-1','-0','5.0','0.1','1e2','  ','39693','9999999999']){
    assert.equal(locateRow(arg),null);
    assert.equal(locateFrame('0',arg),null);
    assert.equal(locateFrame(arg,'0'),null);
  }
});
