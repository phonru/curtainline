'use strict';
const test=require('node:test'),a=require('node:assert/strict');
const C=require('../play.js'),levels=C.levels,{inspect}=require('./oracle.cjs');
const reports=levels.map(inspect);
function table(target){
  const map=new Map([[target,0]]);
  for(const [order,dist] of map){
    for(let i=0;i<order.length;i++)for(let j=0;j<order.length;j++){
      const arr=Array.from(order);
      arr.splice(j,0,arr.splice(i,1)[0]);const key=arr.join('');
      if(!map.has(key))map.set(key,dist+1);
    }
  }
  return map;
}
test('every show has a unique running order and every direction matters',()=>{
  a.equal(levels.length,18);
  a.equal(new Set(levels.map(l=>l.name)).size,18);
  for(const [i,l] of levels.entries()){
    a.equal(reports[i].answers.length,1,l.name);
    a.ok(reports[i].without.every(n=>n>1),l.name);
    a.ok(C.valid(l.start,l.start.length));a.equal(C.solution(l),reports[i].answers[0]);
    a.ok(!C.solved(l,l.start));a.ok(C.solved(l,C.solution(l)));
    for(const r of l.rules){
      const d=C.describe(l.start,r);
      a.ok(d.task&&d.reason&&d.cast.every(k=>l.start.includes(k)));
      a.doesNotMatch(d.task+d.reason,/NaN|undefined/);
    }
  }
});
test('automatic first-conflict repair and monotone conflict count each miss distinct shows',()=>{
  a.deepEqual(reports.flatMap((r,i)=>r.monotone?[]:[i+1]),[6,12,14,17,18]);
  a.deepEqual(reports.flatMap((r,i)=>r.firstFix?[]:[i+1]),[11,12]);
  a.deepEqual(reports.map(r=>r.distance),[1,1,2,2,2,2,2,2,2,2,2,3,3,3,4,4,3,4]);
});
test('a plateau is an intended route, changes are not a score',()=>{
  const l=levels[5],orders=new Set();
  for(const who of l.start)for(let i=0;i<5;i++)orders.add(C.move(l.start,who,i));
  orders.delete(l.start);a.equal(orders.size,16);
  const bad=[...orders].map(row=>l.rules.filter(r=>!C.evaluate(row,r)).length);
  a.equal(bad.filter(n=>n===2).length,10);a.equal(bad.filter(n=>n===3).length,6);
  const changed=C.move(l.start,'A',1);
  a.deepEqual(C.changes(l,l.start,changed),{fixed:[1],added:[2,3]});
});
test('all reachable show orders have exact distances and a legal hint that saves one move',()=>{
  let checked=0;
  for(const [i,l] of levels.entries()){
    const target=reports[i].answers[0],dist=table(target);
    a.equal(dist.get(l.start),reports[i].distance);
    for(const [row,d] of dist){
      checked++;a.equal(C.distance(row,target),d);
      const hint=C.hint(l,row);
      if(d===0){a.equal(hint,null);continue;}
      a.equal(C.move(row,hint.who,hint.to),hint.after);
      a.equal(dist.get(hint.after),d-1);
    }
  }
  a.equal(checked,5376);
});
test('direction, adjacency and middle are distinct in text',()=>{
  const b=['next','A','B'];
  a.match(C.describe('BACD',b).reason,/顺序反/);
  a.match(C.describe('ACDB',b).reason,/中间有鼓点、合唱/);
  a.equal(C.describe('BACD',['adj','A','B']).ok,true);
  a.equal(C.describe('DCBA',['inside','B','D','A']).ok,true);
  a.equal(C.describe('ACDB',['mirror','C','D']).ok,true);
  a.equal(C.describe('ABCD',['near','B','A','C']).ok,false);
  a.match(C.describe('ABCD',['near','B','A','C']).reason,/一样远/);
  a.equal(C.describe('ABCD',['either','B','A','C']).ok,false);
  a.equal(C.describe('ABCD',['either','B','A','D']).ok,true);
});
test('insertion destinations refer to the final index in both directions',()=>{
  a.equal(C.move('ABCD','A',2),'BCAD');a.equal(C.move('ABCD','C',0),'CABD');
  a.equal(C.move('ABCDEF','A',5),'BCDEFA');a.equal(C.move('ABCDEF','F',5),'ABCDEF');
  for(const pair of [['X',2],['AB',1],['A',1.5],['B',4],['B',-1]])a.throws(()=>C.move('ABCD',...pair));
});
test('undo redo independent shows, branch, completion and full saved state',()=>{
  const s=C.start();
  a.ok(!C.history(s,false));a.ok(!C.replace(s,levels[0].start));
  a.ok(C.replace(s,'ABCD'));a.ok(s.levels[0].done);a.ok(C.history(s,false));
  a.equal(s.levels[0].row,'BACD');a.ok(s.levels[0].done);s.current=5;
  C.replace(s,reports[5].path[1]);s.current=0;
  const recovered=C.load(C.save(s));a.deepEqual(recovered,s);a.ok(C.history(recovered,true));
  a.equal(recovered.levels[0].row,'ABCD');
  C.history(s,false);C.replace(s,'BCAD');a.ok(!C.history(s,true));
  for(let i=0;i<50;i++)C.replace(s,i%2?'ACBD':'CBAD');
  a.equal(s.levels[0].past.length,30);a.deepEqual(C.load(C.save(s)),s);
});
test('reject malformed progress and illegal casts, retain only supported fields',()=>{
  const r=JSON.parse(C.save(C.start()));
  for(const value of ['','null','z'.repeat(32769),'{"format":"curtainline-1"}'])a.throws(()=>C.load(value));
  for(const patch of [{row:'AABC'},{row:'ABCX'},{past:['AAA']},{future:null},{done:1},{past:Array(31).fill('BACD')},{row:'ABCD',done:false}]){
    const bad=structuredClone(r);Object.assign(bad.levels[0],patch);a.throws(()=>C.load(JSON.stringify(bad)));
  }
  r.host='unexpected';r.levels[0].more='unknown';
  a.equal(C.save(C.load(JSON.stringify(r))),C.save(C.start()));
});
