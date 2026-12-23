'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {lessons,chapters}=require('../lessons');
const {derivative,determinant,bayes}=require('../core');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const gfx=vm.runInNewContext(source('graphs.js')+';Graphics');
const formulas=vm.runInNewContext(source('formulas.js')+';formulas');
test('目录、卷型与公式',()=>{
 assert.equal(lessons.length,120);
 assert.equal(chapters.length,22);
 assert.equal(formulas.length,lessons.length);
 assert.ok(lessons.every(t=>t.subject!==2||!t.paper.includes('2')));
 assert.ok(!lessons.find(t=>t.title.includes('傅里叶')).paper.includes('3'));
 assert.equal(lessons.find(t=>t.title.includes('差分方程')).paper,'3');
});
test('割线斜率与导数，零增量不可直接相除',()=>{
 assert.equal(derivative({curve:0,x:.5,h:1.5}).secant,2.5);
 for(const curve of [0,1,2])for(const x of [-1,0,1]){
   assert.equal(derivative({curve,x,h:0}).secant,null);
   for(const h of [-1e-6,1e-6]){
     const r=derivative({curve,x,h});assert.ok(Math.abs(r.secant-r.tangent)<4e-6);
   }
 }
});
test('行列式定向、共线和面积',()=>{
 assert.equal(determinant({a:2,b:1,c:-1,d:2}).det,5);
 assert.equal(determinant({a:-1,b:2,c:2,d:1}).det,-5);
 assert.equal(determinant({a:.1,b:.2,c:.3,d:.6}).area,0);
});
test('贝叶斯概率及分母为零',()=>{
 assert.equal(bayes({prior:10,hit:90,falseAlarm:10}).posterior,.5);
 assert.equal(bayes({prior:10,hit:0,falseAlarm:0}).posterior,null);
 for(let prior=0;prior<=100;prior+=10)for(let hit=0;hit<=100;hit++)for(let falseAlarm=0;falseAlarm<=100;falseAlarm+=5){
   const b=bayes({prior,hit,falseAlarm});
   assert.equal(b.tp+b.fp+b.clear+b.missed,1000);
   assert.ok(Number.isInteger(b.flagged));
 }
});
for(const t of lessons)test(t.id+' '+t.title,()=>{
 for(const key of ['title','question','idea','rule','example','ask','reason'])assert.ok(t[key].length>2);
 assert.equal(new Set(t.choices).size,3);
 assert.match(formulas[t.id-1],/<math/);
 if(t.kind)return;
 const [,min,max,by,start]=t.params;
 assert.ok(start>=min&&start<=max);
 for(let i=0;i<=Math.round((max-min)/by);i++){
   const v=+(min+i*by).toFixed(7);
   const {graph,rows}=t.render(v);
   assert.doesNotMatch(JSON.stringify(rows),/NaN|Infinity|null|undefined/);
   if(v===min||v===max||v===start)for(const width of [325,750]){
     const out=gfx.graphic(graph,width,360,true).markup;
     assert.ok(out.length>30);
     assert.doesNotMatch(out,/NaN|Infinity|undefined/);
   }
 }
});

test('120 个专题的模拟题、提示、推导和结论齐全',()=>{
 const entries=vm.runInNewContext(source('advanced.js')+';advancedLessons');
 assert.equal(entries.length,lessons.length);
 for(const [i,t] of entries.entries()){
  assert.equal(t.id,lessons[i].id);
  assert.ok(t.steps.length>=6);
  for(const field of [t.guide,t.tactic,t.question,...t.steps,t.conclusion])assert.ok(field.trim());
 }
});
test('十年三卷每卷 4 题，真题与解法逐一对应',()=>{
 const papers=vm.runInNewContext(source('advanced.js')+';pastPapers');
 assert.equal(papers.length,120);
 assert.equal(new Set(papers.map(p=>p.source)).size,120);
 assert.equal(new Set(papers.map(p=>[p.year,p.paper,p.question].join('-'))).size,120);
 for(let year=2017;year<=2026;year++)for(let paper=1;paper<=3;paper++){
  const rows=papers.filter(t=>t.year===year&&t.paper===paper);
  assert.equal(rows.length,4);
  for(const t of rows){
   assert.ok(lessons[t.lesson-1].paper.includes(String(paper)));
   assert.ok(t.source.startsWith(`https://keesay.cn/math/paper/math${paper}-${year}#q-`));
   assert.ok(t.solution.steps.length>=6);
   for(const field of [t.hint,t.solution.problem,...t.solution.steps,t.solution.answer])assert.ok(field.trim());
  }
 }
 const cov=papers.find(p=>p.year===2020&&p.paper===1&&p.question===14);
 assert.match(cov.hint,/协方差/);
 assert.match(cov.solution.problem,/协方差/);
});
