'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const paths={
 curve:'M3 3v18h18M5 16C11 16 8 6 20 5',cube:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
 bars:'M4 20V10h4v10zM10 20V4h4v16zM16 20v-7h4v7z',book:'M12 6c-3-2-7-2-10-1v14q6-2 10 1 4-3 10-1V5q-5-2-10 1v14',
 full:'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4',plot:'M3 3v18h18M6 15q4-12 7-5t8-6',
 drag:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 tune:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 4v4M16 10v4M8 16v4',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',bulb:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4',
 pen:'M15 5l4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',
 close:'M6 6l12 12M18 6 6 18',play:'M6 3l14 9-14 9z',pause:'M8 5v14m8-14v14',
 list:'M3 5h1M3 12h1M3 19h1M8 5h13M8 12h13M8 19h13',down:'M6 9l6 6 6-6'};
function icon(name){return '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'" fill="'+(name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(name==='pause'?4:1.85)+'" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
all('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const {lessons,chapters}=course;
const titles=['高等数学','线性代数','概率统计'];
const saved=new Map(),done=new Set();
let topic,state,frame,step=0,subject=-1,drag=null,convert,inputs;
const fmt=x=>typeof x==='number'?String(+x.toFixed(4)).replace('-','−'):x;
const labels=p=>[...p].map(k=>'数'+'〇一二三'[k]).join(' / ');
const num=x=>String(x).padStart(2,'0');
const defaults={derivative:{curve:0,x:.5,h:1.5},det:{a:2,b:1,c:-1,d:2},bayes:{prior:10,hit:90,falseAlarm:10}};
function initial(t){return {...(defaults[t.kind]||{t:t.params[4]}),assist:t.kind!=='bayes'}}
try{JSON.parse(localStorage.getItem('mathlab.done.1')||'[]').forEach(id=>done.add(id))}catch{}
const logQuiz=reviewBook('math',lessons.map(x=>({id:'lab-'+x.id,raw:x.id,name:x.title})),()=> 'lab-'+topic.id,['mathlab.done.1']);
function mainModel(){
 if(!topic.kind)return topic.render(state.t);
 if(topic.kind==='derivative'){
  const {curve,x,h}=state, {name,f,rule}=MathLab.curves[curve],{y,b,z,rise,secant,tangent}=MathLab.derivative(state);
  const ext=Math.max(2.05,Math.abs(x),Math.abs(b)),l=Math.min(-2.55,x-.6,b-.65),r=Math.max(3.15,x+.6,b+.85);
  const box=curve===0?[l,r,-1.15,Math.max(5,ext**2*1.2)]:curve===1?[l,r,Math.min(-3,y*1.3,z*1.3),Math.max(3,y*1.3,z*1.3)]:[Math.min(-4,l),Math.max(4,r),-1.65,1.65];
  const graph={type:'plot',box,keys:'函数曲线|割线 AB|切线',fs:[f,u=>h===0?NaN:y+secant*(u-x),u=>y+tangent*(u-x)],pts:[[x,y,0,'A'],[b,z,1,'B']],tri:true};
  return {graph,rows:[['割线斜率',h?fmt(secant):'未定义'],['切线斜率',fmt(tangent)]],
    eq:h?'Δy / h = '+fmt(rise)+' / '+fmt(h)+' ≈ '+fmt(secant):'h = 0 时两点重合，不能直接相除。',extra:'f′(x) = '+rule};
 }
 if(topic.kind==='det'){
   const {a,b,c,d}=state,{det,area,direction}=MathLab.determinant(state);
   return {graph:{type:'vec',keys:'向量 u|向量 v',arrows:[[a,b],[c,d]],drag:true,lines:[],poly:[[0,0],[a,b],[a+c,b+d],[c,d]]},
     eq:'det = ad − bc = '+fmt(det),rows:[['面积',area],['从 u 到 v',direction]]};
 }
 const {tp,fp,missed,flagged,posterior}=MathLab.bayes(state);
 return {graph:{type:'dots',keys:'检出|误报|漏检|正常通过',tp,fp,missed},eq:'次品报警 '+tp+' 件，合格品误报 '+fp+' 件',
   rows:[['报警总数',flagged],['报警后次品率',posterior===null?'未定义':fmt(100*posterior)+'%']]};
}
function makeControls(){
 let fn='';
 if(topic.kind==='derivative'){
   fn='<div class="functions"><span>函数 f(x)</span>'+MathLab.curves.map((v,i)=>'<button data-curve="'+i+'">'+v.name+'</button>').join('')+'</div>';
   inputs=[['x','切点位置 x₀',-1.5,1.5,.05],['h','横向间距 h',-2,2,.01]];
 }else if(topic.kind==='det'){
   inputs=[['a','u 横坐标 a',-3,3,.1],['b','u 纵坐标 b',-3,3,.1],['c','v 横坐标 c',-3,3,.1],['d','v 纵坐标 d',-3,3,.1]];
 }else if(topic.kind==='bayes'){
   inputs=[['prior','次品率（%）',0,100,10],['hit','检出率（%）',0,100,1],['falseAlarm','误报率（%）',0,100,1]];
 }else inputs=[['t',...topic.params]];
 $('#controls').innerHTML=fn+inputs.map(([k,label,min,max,by])=>'<label class="slider '+k+'"><span>'+label+'<output></output></span><input type="range" id="val-'+k+'" min="'+min+'" max="'+max+'" step="'+by+'"><span class="ends"><small>'+fmt(min)+'</small><small>'+fmt(max)+'</small></span></label>').join('');
 for(const [key] of inputs){
   const el=$('#val-'+key);
   el.oninput=()=>{stop();state[key]=el.valueAsNumber;draw()};
 }
 all('[data-curve]').forEach(btn=>btn.onclick=()=>{stop();state.curve=Number(btn.dataset.curve);page(step);draw()});
}
function draw(){
 if(!topic)return;
 const {graph,eq,rows,extra}=mainModel();
 const formula=$('#key math');
 if(formula&&!topic.kind){
   $('#key').style.fontSize='20px';
   if(formula.scrollWidth>$('#key').clientWidth-8)$('#key').style.fontSize=Math.max(13,19*($('#key').clientWidth-8)/formula.scrollWidth)+'px';
 }
 const w=$('#view').clientWidth,h=$('#view').clientHeight;
 if(!w||!h)return;
 const {markup,from}=Graphics.graphic(graph,w,h,state.assist);
 convert=from;
 $('#chart').setAttribute('viewBox','0 0 '+w+' '+h);
 $('#chart').innerHTML=markup;
 $('#chart').setAttribute('aria-label',topic.title+'。'+rows.map(r=>r.join(' ')).join('，'));
 $('#legend').innerHTML=graph.keys?graph.keys.split('|').map((key,i)=>'<span class="mark series-'+i+'">'+key+'</span>').join(''):'';
 for(const [key] of inputs){
   const el=$('#val-'+key);
   el.value=state[key];
   el.style.setProperty('--fill',100*(+el.value-el.min)/(el.max-el.min)+'%');
   el.previousElementSibling.querySelector('output').textContent=key==='x'||key==='h'?state[key].toFixed(2):fmt(state[key]);
 }
 all('[data-curve]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.curve)===state.curve));
 const result=$('#results');
 result.innerHTML='<strong>实时计算</strong>'+(eq?'<div class="equation">'+eq+'</div>':'')+'<div class="metrics">'+rows.map(([k,v])=>'<div><span>'+k+'</span><b>'+fmt(v)+'</b></div>').join('')+'</div>'+(extra?'<div class="formula">'+extra+'</div>':'');
 $('#toggle').checked=state.assist;
 $('#toggleText').textContent=topic.kind==='bayes'?'只看报警':graph.type==='bars'?'显示数值':graph.type==='plot'||graph.type==='vec'||graph.type==='cloud'?'辅助线':'标注';
}
function stop(){
 cancelAnimationFrame(frame);frame=0;
 $('#play').innerHTML=icon('play')+({derivative:'演示 h 趋近于 0',det:'演示方向翻转',bayes:'演示次品率变化'}[topic.kind]||'自动演示');
 $('#results').setAttribute('aria-live','polite');
}
$('#play').onclick=()=>{
 if(frame){stop();return}
 $('#play').innerHTML=icon('pause')+'暂停演示';
 $('#results').setAttribute('aria-live','off');
 let start=performance.now(),original={...state},last=-100;
 function play(now){
   const q=Math.min(1,Math.max(0,(now-start)/4500));
   if(now-last>30||q===1){
     last=now;
     if(topic.kind==='derivative')state.h=+((original.h||1.5)*(1-q)**1.4).toFixed(2);
     else if(topic.kind==='det'){
       state.c=+(original.c*(1-2*q)).toFixed(1);
       state.d=+(original.d*(1-2*q)).toFixed(1);
     }else if(topic.kind==='bayes')state.prior=10*Math.round(10*(1-q));
     else{
       const [,a,b,s]=topic.params;
       state.t=+(a+Math.round((b-a)*q/s)*s).toFixed(6);
     }
     draw();
   }
   if(q<1)frame=requestAnimationFrame(play);else stop();
 }
 frame=requestAnimationFrame(play);
};
$('#reset').onclick=()=>{stop();state=initial(topic);saved.set(topic.id,state);page(0);draw()};
$('#toggle').onchange=e=>{state.assist=e.target.checked;draw()};
const chart=$('#chart');
chart.onpointerdown=e=>{
 const i=e.target.dataset.point;if(i===undefined)return;
 stop();drag={i:+i,from:convert};chart.setPointerCapture(e.pointerId);e.preventDefault();
};
chart.onpointermove=e=>{
 if(!drag)return;
 const rect=chart.getBoundingClientRect(),[x,y]=drag.from(e.clientX-rect.left,e.clientY-rect.top);
 function move(k,v){const el=$('#val-'+k);el.value=v;state[k]=el.valueAsNumber}
 if(topic.kind==='derivative')drag.i?move('h',x-state.x):move('x',x);
 else if(topic.kind==='det'){move(drag.i?'c':'a',x);move(drag.i?'d':'b',y)}
 draw();
};
chart.onlostpointercapture=()=>drag=null;

function page(n){
 step=n;$('#page').textContent=(step+1)+' / 3';$('#prev').disabled=step===0;$('#next').disabled=step===2;
 $('#steps').innerHTML=['直观理解','公式与条件','例题拆解'].map((s,i)=>'<button aria-pressed="'+(step===i)+'">'+num(i+1)+'　'+s+'</button>').join('');
 all('#steps button').forEach((b,i)=>b.onclick=()=>page(i));
 let example=topic.example;
 if(topic.kind==='derivative'&&state.curve===1)example='取 f(x)=x³，立方差展开后，差商为 3x₀²+3x₀h+h²。让 h 趋于 0，含 h 的项都消失，留下 3x₀²。';
 if(topic.kind==='derivative'&&state.curve===2)example='取 f(x)=sin x，和差化积后，差商为 cos(x₀+h/2) 乘以 sin(h/2)/(h/2)。后一个因子趋于 1，所以斜率趋于 cos x₀。';
 $('#explain').textContent=[topic.idea,topic.rule,example][step];
 if(step===0)$('#explain').insertAdjacentHTML('beforeend','<p class="reading">'+advancedLessons[topic.id-1].guide+'</p>');
 if(step===1&&topic.kind)$('#explain').insertAdjacentHTML('beforeend','<div class="reference">'+formulas[topic.id-1]+'</div>');
}
$('#prev').onclick=()=>page(step-1);$('#next').onclick=()=>page(step+1);
function quiz(){
 $('#problem').textContent=topic.ask;
 $('#status').textContent=done.has(topic.id)?'✓ 已答对':'单选题';
 const start=(topic.id*7+Math.floor(topic.id/4))%3;
 $('#feedback').textContent='';
 $('#answers').replaceChildren();
 for(let i=0;i<3;i++){
   const k=(i+start)%3,b=document.createElement('button');
   b.textContent='ABC'[i]+'　'+topic.choices[k];
   b.onclick=()=>{
     all('#answers button').forEach(v=>v.className='');
     logQuiz(!k); b.className=k?'wrong':'correct';
     $('#feedback').textContent=(k?'再想一想。':'答对了！')+topic.reason;
     if(!k){done.add(topic.id);$('#status').textContent='✓ 已答对';try{localStorage.setItem('mathlab.done.1',JSON.stringify([...done]))}catch{}}
   };
   $('#answers').append(b);
 }
}
function practice(){
 const entry=advancedLessons[topic.id-1];
 $('#challenge').innerHTML=entry.question;
 $('#tactic').open=false;
 $('#tactic p').innerHTML=entry.tactic;
 $('#conclusion p').innerHTML=entry.conclusion;
 bindSteps(entry.steps,{
  list:$('#working'),answer:$('#conclusion'),question:$('#challenge'),
  progress:$('#progress'),expand:$('#expand'),reveal:$('#reveal')
 });
 relatedPapers();
}
function bindSteps(steps,{list,answer,question,progress,expand,reveal}){
 const total=steps.length;
 function display(count){
  if(count===0)list.replaceChildren();
  while(list.children.length<count){
   const row=document.createElement('li');
   row.innerHTML=steps[list.children.length];
   list.append(row);
  }
  progress.textContent=count+' / '+total;
  answer.hidden=count!==total;
  expand.textContent=count===total?'全部收起':'全部展开';
  reveal.textContent=count===total?'收起解析':'查看第 '+(count+1)+' 步';
 }
 expand.onclick=()=>display(list.children.length===total?0:total);
 reveal.onclick=()=>{
  const count=list.children.length;
  display(count===total?0:count+1);
  if(count===total)question.scrollIntoView({block:'center'});
  else reveal.scrollIntoView({block:'nearest'});
 };
 display(0);
}
$('#practiceLink').onclick=()=>{stop();$('.workbook').focus({preventScroll:true});$('.workbook').scrollIntoView()};
const archive=$('#archive');
function paperRow(item){
 const row=document.createElement('article'),link=document.createElement('a');
 link.textContent=`${item.year} 年 · 数学${'一二三'[item.paper-1]} · 第 ${item.question} 题 ↗`;
 link.href=item.source;link.target='_blank';link.rel='noopener noreferrer';
 const lesson=document.createElement('button');
 lesson.textContent=lessons[item.lesson-1].title;
 lesson.onclick=()=>{if(archive.open)archive.close();go(lessons[item.lesson-1])};
 row.append(link,lesson);
 const solution=document.createElement('button');
 solution.className='paper-solution';solution.textContent='站内精讲 · 逐步推导';
 solution.onclick=()=>showPaperSolution(item);row.append(solution);
 const tip=document.createElement('details'),label=document.createElement('summary'),text=document.createElement('p');
 label.textContent='解题切入点';text.textContent=item.hint;
 tip.append(label,text);row.append(tip);return row;
}
function showPaperSolution(item){
 const data=item.solution;
 stop();
 $('#solutionMeta').textContent=item.year+' 年 · 数学'+('一二三'[item.paper-1])+' · 第 '+item.question+' 题';
 $('#solutionSource').href=item.source;
 $('#solutionProblem').innerHTML=data.problem;
 $('#solutionHint').open=false;
 $('#solutionHint p').textContent=item.hint;
 $('#solutionAnswer p').innerHTML=data.answer;
 bindSteps(data.steps,{
  list:$('#solutionSteps'),answer:$('#solutionAnswer'),question:$('#solutionProblem'),
  progress:$('#solutionProgress'),expand:$('#solutionExpand'),reveal:$('#solutionReveal')
 });
 // Keep the index open underneath so closing a solution restores focus and scroll position.
 $('#solution').showModal();
 $('#solution').scrollTop=0;
}
function relatedPapers(){
 const type=$('#paper').value;
 const available=pastPapers.filter(p=>!type||String(p.paper)===type);
 let selected=available.filter(p=>p.lesson===topic.id),label='本节考点';
 if(!selected.length){
  selected=available.filter(p=>lessons[p.lesson-1].index===topic.index);label='同章练习';
 }
 if(!selected.length){
  selected=available.filter(p=>lessons[p.lesson-1].subject===topic.subject);label='同学科拓展';
 }
 $('#relatedLabel').textContent=label+' · '+topic.name;
 $('#related').replaceChildren(...selected.slice(0,3).map(paperRow));
}
for(const year of new Set(pastPapers.map(p=>p.year)))$('#examYear').add(new Option(year+' 年',year));
function examView(){
 const year=$('#examYear').value,type=$('#examType').value;
 const query=$('#examSearch').value.trim().toLowerCase();
 const rows=pastPapers.filter(p=>{
  const t=lessons[p.lesson-1];
  return (!year||p.year===+year)&&(!type||p.paper===+type)&&
   [t.name,t.title,p.hint].join(' ').toLowerCase().includes(query);
 });
 $('#examCount').textContent=rows.length+' 题';
 $('#examList').replaceChildren(...rows.map(paperRow));$('#examList').scrollTop=0;
 if(!rows.length)$('#examList').textContent='没找到相关真题。换个关键词，或选择全部年份和卷型。';
}
$('#examSearch').oninput=$('#examYear').onchange=$('#examType').onchange=examView;
all('.openPapers').forEach(button=>button.onclick=()=>{
 stop();$('#examType').value=$('#paper').value;examView();archive.showModal();
});

function go(t){
 if(!t)return;
 if(location.hash==='#lab-'+t.id)show();else location.hash='lab-'+t.id;
}
function pool(){return lessons.filter(t=>t.paper.includes($('#paper').value))}
function browse(){
 const list=pool(),i=list.indexOf(topic);
 for(const [btn,t,prefix] of [[$('#back'),list[i-1],'← 上一节　'],[$('#forward'),list[i+1],'下一节　']]){
   btn.disabled=!t;btn.textContent=t?prefix+t.title:'';btn.onclick=()=>go(t);
 }
}
// Use exact words from the lesson without changing the accessible text.
function heading(){
 const {title,question,kind,subject}=topic;
 document.body.dataset.subject=subject;
 const match=title.match(kind==='derivative'?/导数/:kind==='bayes'?/贝叶斯公式/:/^[^与]+/);
 if(match){
   const concept=document.createElement('span');
   concept.textContent=match[0];
   $('h1').replaceChildren(title.slice(0,match.index),concept,title.slice(match.index+match[0].length));
 }else $('h1').textContent=title;

 const prompt=$('#question');
 if(kind!=='derivative'){prompt.textContent=question;return}
 // The question, legend, plot and readouts refer to the same two lines.
 prompt.replaceChildren();
 for(const word of question.split(/(割线|切线)/)){
   if(word==='割线'||word==='切线'){
     const term=document.createElement('strong');
     term.className=word==='割线'?'series-1':'series-2';
     term.textContent=word;
     prompt.append(term);
   }else prompt.append(word);
 }
}
function show(){
 const next=lessons.find(t=>'#lab-'+t.id===location.hash)||lessons.find(t=>t.kind==='derivative');
 if(!advancedLessons[next.id-1]){
   const hash=location.hash;
   loadChapter(next.index).then(()=>{if(location.hash===hash && advancedLessons[next.id-1])show()})
     .catch(()=>{if(location.hash===hash)$('#plotTitle').textContent='章节未载入，请联网刷新'});
   return;
 }
 topic=next;
 if(!topic.paper.includes($('#paper').value))$('#paper').value='';
 stop();drag=null;
 if(!saved.has(topic.id))saved.set(topic.id,initial(topic));
 state=saved.get(topic.id);
 document.title=topic.title+' · Math Lab';
 document.body.dataset.kind=topic.kind;
 all('[data-lab]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.lab===topic.subject));
 $('#index').innerHTML='<b>LAB '+num(topic.id)+'</b><span>'+topic.name+'</span>'+icon('down');
 heading();
 $('#art').innerHTML=Graphics.art(topic.subject);
 const type=topic.kind||topic.render(state.t).graph.type;
 $('#plotTitle').textContent=({derivative:'函数图像',det:'向量与面积',bayes:'产品检测',field:'向量场',vec:'向量图',surface:'曲面与截线',bars:'数值比较',cloud:'样本散点图',sector:'扇形示意图'}[type]||'函数图像');
 $('#hint').textContent=({derivative:'拖动图中的 A、B 两点，观察斜率变化',det:'拖动向量端点 u、v，改变方向和长度',bayes:'切换到只看报警，比较蓝色与橙色的数量'}[topic.kind]||'调整滑块，对照图形与计算结果');
 $('#key').innerHTML=formulas[topic.id-1];
 makeControls();page(0);quiz();practice();browse();draw();
 window.scrollTo(0,0);
}
const directory=$('#directory');
function directoryView(){
 const query=$('#search').value.trim().toLowerCase();
 const available=pool().filter(t=>(subject<0||t.subject===subject)&&[t.title,t.name,t.idea,t.rule,t.example,t.question,t.ask].join('').toLowerCase().includes(query));
 const select=$('#chapter'),prior=select.value;
 const active=chapters.filter(c=>available.some(t=>t.index===c.index));
 select.innerHTML='<option value="">全部章节</option>'+active.map(c=>'<option value="'+c.index+'">'+c.name+'</option>').join('');
 select.value=active.some(c=>String(c.index)===prior)?prior:'';
 const list=available.filter(t=>!select.value||String(t.index)===select.value);
 $('#subjects').innerHTML=['全部',...titles].map((s,i)=>'<button data-subject="'+(i-1)+'" aria-pressed="'+(i===subject+1)+'">'+s+'</button>').join('');
 all('#subjects button').forEach((b,i)=>b.onclick=()=>{subject=i-1;$('#chapter').value='';directoryView()});
 $('#totals').textContent=list.length+' 个考点　·　已答对 '+list.filter(t=>done.has(t.id)).length+' 题';
 $('#items').innerHTML=chapters.map(c=>{
   const group=list.filter(t=>t.index===c.index);
   if(!group.length)return '';
   return '<h3 data-subject="'+c.subject+'">'+titles[c.subject]+'　/　'+c.name+'</h3>'+group.map(t=>'<button data-id="'+t.id+'" aria-current="'+(t===topic)+'"><small>'+num(t.id)+'</small>'+t.title+(done.has(t.id)?' ✓':'')+'<span>'+labels(t.paper)+'</span></button>').join('');
 }).join('')||'<p>没有匹配的考点，请修改关键词或卷型。</p>';
 $('#items').scrollTop=0;
}
function openCatalog(s){
 stop();subject=s;$('#chapter').value='';$('#search').value='';directoryView();directory.showModal();
}
$('#items').onclick=e=>{const id=e.target.closest('[data-id]')?.dataset.id;if(id){directory.close();go(lessons[+id-1])}};
$('#chapter').onchange=directoryView;$('#search').oninput=$('#paper').onchange=()=>{$('#chapter').value='';directoryView()};
directory.onclose=()=>{if(topic.paper.includes($('#paper').value)){browse();relatedPapers()}};
$('#catalog small').textContent=lessons.length;
$('#catalog').onclick=()=>openCatalog(-1);
$('#index').onclick=()=>{openCatalog(topic.subject);$('#items [aria-current=true]')?.scrollIntoView({block:'center'})};
all('[data-lab]').forEach(b=>b.onclick=()=>{if(+b.dataset.lab===2&&$('#paper').value==='2')$('#paper').value='';openCatalog(+b.dataset.lab)});
$('#guide').onclick=()=>{stop();$('#help').showModal()};
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d&&e.target===document.elementFromPoint(e.clientX,e.clientY)){
 const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
}});
if(!document.fullscreenEnabled)$('#full').hidden=true;
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
window.addEventListener('hashchange',show);
show();
new ResizeObserver(()=>draw()).observe($('#view'));

