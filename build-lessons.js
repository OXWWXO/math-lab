'use strict';
// 只在编写讲义时使用 KaTeX。页面直接读取已转义的文本与原生 MathML。
const fs=require('node:fs'), path=require('node:path'), katex=require('katex');
const {lessons}=require('./lessons');
const read=name=>fs.readFileSync(path.join(__dirname,'author',name+'.txt'),'utf8').replace(/\r/g,'').trim();
function typeset(line){
 const parts=line.split('$');
 if(parts.length%2===0)throw Error('未配对的公式分隔符 '+line);
 return parts.map((s,i)=>{
  if(i%2===0)return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return katex.renderToString(s,{output:'mathml',strict:'error'});
 }).join('');
}
const chapters=['foundation','calculus','extra','advanced','linear','stats','probability'];
const advanced=Array(lessons.length);
for(const file of chapters){
 for(const block of read(file).split(/(?=^\d+ [^\n]*\|)/m)){
  const [head,question,...lines]=block.split('\n').map(s=>s.trim()).filter(Boolean);
  const match=head.match(/^(\d+)\s+([^|]+)\|(.+)$/);
  if(!match)throw Error('标题格式有误 '+file+' '+head);
  const id=Number(match[1]);
  if(!lessons[id-1]||advanced[id-1])throw Error('编号无效或重复 '+id);
  const conclusion=lines.pop()?.replace(/^(?:总结答案|答案|结论|最终答案)[：:]/,'');
  if(!question||!conclusion||lines.length<6)throw Error('讲义不完整 '+id);
  advanced[id-1]={id,guide:typeset(match[2]),tactic:typeset(match[3]),question:typeset(question),steps:lines.map(typeset),conclusion:typeset(conclusion)};
 }
}
for(const {id} of lessons)if(!advanced[id-1])throw Error('缺少讲义 '+id);
const papers=[],seen=new Set();
for(const file of ['papers','papers2','papers3']){
 for(const line of read(file).split('\n').filter(Boolean)){
  const match=line.match(/^(\d{4}) ([123]) (\d+) (\d+) (q-\d+) (.+)$/);
  if(!match)throw Error('真题索引格式有误 '+line);
  const [year,paper,question,lesson]=match.slice(1,5).map(Number);
  const key=`${year}-${paper}-${question}`;
  if(seen.has(key)||year<2017||year>2026||question<1||question>(year<2021?23:22)||!lessons[lesson-1]?.paper.includes(String(paper)))throw Error('核对真题 '+line);
  seen.add(key);
  papers.push({year,paper,question,lesson,hint:match[6],source:`https://keesay.cn/math/paper/math${paper}-${year}#${match[5]}`});
 }
}
for(let year=2017;year<=2026;year++)for(let paper=1;paper<=3;paper++){
 if(papers.filter(p=>p.year===year&&p.paper===paper).length!==4)throw Error(`请检查 ${year} 数${paper} 的选题数`);
}
const solutions=new Map();
for(const file of ['solutions1','solutions2','solutions3']){
 const blocks=read(file).split(/(?=^\d{4} [123] \d+ )/m).map(s=>s.trim()).filter(Boolean);
 for(const block of blocks){
  const lines=block.split('\n').map(s=>s.trim()).filter(Boolean);
  const head=lines.shift(), match=head.match(/^(\d{4}) ([123]) (\d+) (.+)$/);
  if(!match||lines.length<7)throw Error('真题精讲格式有误 '+file+' '+head);
  const key=match[1]+'-'+match[2]+'-'+match[3];
  if(!seen.has(key))throw Error('真题精讲未收录在索引中 '+key);
  if(solutions.has(key))throw Error('真题精讲重复 '+key);
  solutions.set(key,{problem:typeset(match[4]),steps:lines.slice(0,-1).map(typeset),answer:typeset(lines.at(-1))});
 }
}
for(const paper of papers){
 const key=paper.year+'-'+paper.paper+'-'+paper.question;
 if(!solutions.has(key))throw Error('缺少真题精讲 '+key);
 paper.solution=solutions.get(key);
}
papers.sort((a,b)=>b.year-a.year||a.paper-b.paper||a.question-b.question);
const serialize=items=>items.map(item=>JSON.stringify(item)).join(',\n');
fs.writeFileSync(path.join(__dirname,'advanced.js'),`const advancedLessons = [\n${serialize(advanced)}\n];\nconst pastPapers = [\n${serialize(papers)}\n];\n`);
console.log(`built ${advanced.length} lessons and ${papers.length} paper solutions`);
