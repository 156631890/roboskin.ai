import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pilotCost, startingQuote, shortlistCsv, budgetCsv } from '../src/lib/pilot-cost.mjs';
import { selectedQuestion } from '../src/lib/quote.mjs';
const read=p=>JSON.parse(readFileSync('public/'+p+'.json'));
const data=read('robotics-procurement');

test('pilot cost in cents counts equipment and monthly charges per unit but project extras only once',()=>{
  for(const [upfront,monthly,fixed] of [['125.25','14.30','136.65'],['0','499','0'],['13500','0','122.01']]){
    for(const n of [1,2,5,22,100,999]) for(const m of [1,5,12,30,120]){
      const total=pilotCost(String(m),String(n),upfront,monthly,fixed);
      assert.equal(total,Math.round(+upfront*100)*n + Math.round(+monthly*100)*n*m + Math.round(+fixed*100));
      assert.ok(Number.isSafeInteger(total));
    }
  }
  assert.equal(pilotCost('12','1','0','499','0'),598800);
});

test('incomplete terms, malformed amounts and out-of-range horizons remain unresolved',()=>{
  for(const bad of ['',' ','1.000','0.0001','-1','1,234','1e7','999999999.99','NaN']){
    for(const i of [2,3,4]){
      const args=['12','1','1','1','20'];
      args[i]=bad;
      assert.equal(pilotCost(...args),null);
    }
  }
  for(const m of ['0','-1','1.5','121','Infinity'])assert.equal(pilotCost(m,'1','10','0','0'),null);
  assert.equal(pilotCost('12','1000','10','0','0'),null);
  assert.equal(pilotCost('6','5','0','0','0'),null);
});

test('the vendor disclaimer and development editions cannot generate a false zero cost',()=>{
  const quotes=data.prices.filter(x=>x.usd===null);
  assert.deepEqual(quotes.map(x=>x.key),['r1-edu','g1-edu','h2-edu','h2']);
  assert.equal(data.prices.find(x=>x.key==='h2-standard').usd,29900);
  assert.equal(data.prices.find(x=>x.key==='g1').usd,13500);
  assert.equal(data.prices.find(x=>x.key==='h2').usd,null);
  for(const row of data.prices){
    const q=startingQuote(row);
    assert.equal(q.fixed,'');
    assert.equal(pilotCost('12','1',q.upfront,q.recurring,'0'),row.usd===null?null:row.usd*100*(row.basis==='monthly'?12:1));
  }
});

test('all comparison records have first-party links and valid inquiry anchors without collisions',()=>{
  const all=[...read('model-evaluation').entries,...read('buying-checklists').entries,...data.entries];
  assert.equal(new Set(all.map(x=>x.id)).size,all.length);
  for(const e of data.entries){
    assert.equal(e.inquiry,data.publisher+'/research-services#inquiry-'+e.id);
    assert.equal(selectedQuestion(new URL(e.inquiry).hash,all),e.researchQuestion);
    assert.equal(selectedQuestion(new URL(e.inquiry).hash+'?auto=1',all),'');
  }
  for(const row of [...data.prices,...data.models,...data.companies]){
    const u=new URL(row.source);
    assert.equal(u.protocol,'https:');
    assert.ok(row.name && u.hostname!=='roboskin.ai');
  }
  assert.equal(new Set(data.companies.map(x=>x.name)).size,10);
});

test('pilot export separates list, options per unit and a single project charge',()=>{
  const options=['g1-edu','neo-sub'].map(key=>startingQuote(data.prices.find(row=>row.key===key)));
  const exportCsv=()=>budgetCsv(data.prices,options,'2','12',data.priceReviewed);
  assert.equal(exportCsv(),null);
  for(const row of options){row.fixed='100.15';row.extrasPerRobot='10.30'}
  assert.equal(exportCsv(),null);
  options[0].upfront='14000';
  const csv=exportCsv();
  assert.ok(csv.includes('"quote","","2","12","14000","10.30","0","100.15","28120.75"'));
  assert.ok(csv.includes('"monthly","499","2","12","0","10.30","499","100.15","12096.75"'));
  for (const extra of ['','1e2','-1','0.001','=2']){
    options[1].extrasPerRobot=extra;
    assert.equal(exportCsv(),null);
  }
  assert.equal(pilotCost('12','2','0','0','100','50'),null);
});

test('shortlist CSV retains each selected request, escapes quotes and neutralizes formulas',()=>{
  const raw=shortlistCsv(data.companies);
  assert.equal(raw.trim().split('\r\n').length,data.companies.length+1);
  for(const co of data.companies) assert.ok(raw.includes(co.source));
  const changed=shortlistCsv([{...data.companies[0],name:'=SUM(A1)',product:'a "model", v1'}]);
  assert.ok(changed.includes("'=SUM(A1)"));
  assert.ok(changed.includes('a ""model"", v1'));
});
