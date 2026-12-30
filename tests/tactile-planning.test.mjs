import test from 'node:test';
import assert from 'node:assert/strict';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';
const { windowCounts, inspectMode, fitMini, handCoverage, timing, readUnits } = createTypeScriptLoader()('src/lib/tactile-planning.ts');
test('period bounds hold at exact edges and at every tested arrival phase', () => {
  for (const us of [1,1000,5000,10000,16666,16667,20000,39999,40000,40001,50000,100000,500000,999999,1000000]) {
    for (const s of windowCounts(String(us/1000))) {
      const n = us*s.hz;
      assert.equal(s.min,Math.floor(n/1000000));
      assert.equal(s.max,s.min+(n%1000000===0?0:1));
      const check = new Set();
      for(const phase of [0,1,250000,500000,750000,999999,n%1000000]){
        let count=0;
        for (let t=phase;t<n;t+=1000000) count++;
        check.add(count);
        assert.ok(count>=s.min&&count<=s.max);
      }
      assert.ok(check.has(s.min)&&check.has(s.max));
    }
  }
  assert.deepEqual(windowCounts('20').map(s=>[s.min,s.max]),[[0,1],[1,2],[20,20],[1,2],[0,1]]);
  for(const invalid of ['','0','1e3','0.0001','1001','+8','20x']) assert.equal(windowCounts(invalid),null);
});
test('the documented default differs from connect() at 87a28bb',()=>{
  assert.equal(inspectMode(0,60).isConnection,true);
  assert.equal(inspectMode(1,30).inReadme,true);
  assert.equal(inspectMode(1,30).isConnection,false);
  assert.equal(inspectMode(0,15),null);
  assert.equal(inspectMode(1,60),null);
  assert.equal(inspectMode(-1,30),null);
  for(const [i,rate] of [[0,30],[0,60],[1,15],[1,30]]) assert.equal(inspectMode(i,rate).pixels,i?307200:76800);
});
test('unrotated and rotated rectangular fields keep a margin on each side',()=>{
  assert.deepEqual(fitMini('16','12','1'),[{x:16,y:12,dx:.6,dy:.3,fits:true},{x:12,y:16,dx:4.6,dy:-3.7,fits:false}]);
  for(const w of [1,12,14.29,14.3,14.31,16,18.6,26])for (const h of [1,12,14.3,17,18.6])for(const pad of [0,.01,.1,1,3]){
    const [a,b]=fitMini(String(w),String(h),String(pad));
    assert.equal(a.fits,Math.round(w*100)+Math.round(pad*200)<=1860&&Math.round(h*100)+Math.round(pad*200)<=1430);
    assert.deepEqual(b,fitMini(String(h),String(w),String(pad))[0]);
  }
  assert.equal(fitMini('18.60','14.30','0')[0].fits,true);
  assert.equal(fitMini('','2','0'),null);
  assert.equal(fitMini('2','3','-2'),null);
});
test('module counts distinguish axes, items and locations across both layouts',()=>{
  for(const [i,f,ft,p,ph,b,full] of [[0,4,30,11,16,72,368],[1,5,12,10,3,24,114]]){
    for(let x=0;x<=f;x++)for(let y=0;y<=p;y++)for (const include of [true,false]) {
      const a=handCoverage(i,String(x),String(y),include);
      assert.equal(a.total,x*ft+y*ph+Number(include)*b);
      assert.equal(a.full,full);assert.equal(a.total+a.diff,full);
      assert.equal(a.items,a.total*4);assert.equal(a.axes,a.total*3);
    }
    assert.equal(handCoverage(i,String(f+1),'0',false),null);
    assert.equal(handCoverage(i,'0',String(p+1),true),null);
    assert.equal(handCoverage(i,'1.5','0',true),null);
  }
});
test('use an inclusive timing limit and preserve unknown onset',()=>{
  for(const [start,end] of [[100,108],[0,0],[1.25,1.25],[1.1,3.13]])for(const delay of [0,1.002,5,13.7])for (const lag of [0,.001,2,30.02]) {
    const a=Math.round(start*1000),b=Math.round(end*1000),flag=b+Math.round(delay*1000),jaw=flag+Math.round(lag*1000);
    for(const t of [1,40000,jaw-a,jaw-b,jaw-a-1,jaw-b-1].filter(t=>t>0)){
      const q=timing([a,b,flag,jaw,t].map(v=>String(v/1000)));
      assert.equal(q.result,jaw<=a+t?'Within limit':jaw>b+t?'Over limit':'Inconclusive');
      assert.equal(q.lag,lag);
    }
  }
  const trial=['100','108','120','145','40'];const a=timing(trial);
  assert.deepEqual([a.lo,a.hi,a.result],[37,45,'Inconclusive']);
  for(const x of [['109','108','120','145','40'],['100','121','120','145','40'],['0','1','4','3','7'],['0','1','2','3','0'],['0','1','','3','2'],[]]) assert.equal(timing(x),null);
  assert.equal(readUnits('1.111',2,10),null);
});
