'use strict';
// node build.js 生成便于分享的单文件版。预生成的公式已随源码保存。
const fs=require('node:fs'), path=require('node:path');
const file=name=>path.join(__dirname,name);
const read=name=>fs.readFileSync(file(name),'utf8');
if(process.argv.includes('--formulas')){
 const katex=require('katex');
 const tex=read('formulas.txt').trim().split(/\r?\n/);
 if(tex.length!==require('./lessons.js').lessons.length)throw Error('公式数量与考点不一致');
 const result=tex.map(line=>katex.renderToString(line,{output:'mathml',displayMode:true}));
 fs.writeFileSync(file('formulas.js'),'const formulas = '+JSON.stringify(result,null,1)+';\n');
}
const {advancedLessons,pastPapers}=require('node:vm').runInNewContext(read('advanced.js')+';({advancedLessons,pastPapers})');
const {lessons,chapters}=require('./lessons.js');
fs.mkdirSync(file('chapters'),{recursive:true});
for(const {index} of chapters){
 const rows=advancedLessons.filter(x=>lessons[x.id-1].index===index);
 fs.writeFileSync(file('chapters/'+index+'.js'),'for(const row of '+JSON.stringify(rows)+') advancedLessons[row.id-1]=row;\n');
}
fs.writeFileSync(file('catalog.js'),'const advancedLessons=[],pastPapers='+JSON.stringify(pastPapers)+';\n');
const scripts=[];
const html=read('index.html')
 .replace(/<link rel="stylesheet" href="style.css">/,()=>'<style>\n'+read('style.css')+'\n</style>')
 .replace(/<script defer src="([\w.]+)"><\/script>/g,(_,name)=>{
   scripts.push('<script>\n'+read(name==='catalog.js'?'advanced.js':name)+'\n</script>');return '';
 })
 .replace('</body>',()=>scripts.join('\n')+'\n</body>');
fs.writeFileSync(file('MathLab.html'),html.split(/\r?\n/).map(line=>line.trimEnd()).join('\n'));
