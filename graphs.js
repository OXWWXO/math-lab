'use strict';
const Graphics=(()=>{
const blue='#214fa4', orange='#dc551b', green='#008674', ink='#343e50', colors=[blue,orange,green,'#8996ab'];
const fmt=x=>String(+x.toFixed(3)).replace('-','−');
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const path=(d,color=blue,width=2,more='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" stroke-linecap="round" stroke-linejoin="round" '+more+'/>';
const polygon=(pts,color,opacity=.14)=>'<polygon points="'+pts.join(' ')+'" fill="'+color+'" opacity="'+opacity+'"/>';
const circle=(x,y,r,color,more='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" '+more+'/>';
// Use darker inks for small annotations on paper than for the plotted strokes.
const labelInk=color=>color===orange?'var(--orange)':color===green?'var(--green)':color;
const label=(x,y,val,color=ink,size=13,anchor='middle',attr='')=>'<text x="'+x+'" y="'+y+'" fill="'+labelInk(color)+'" font-size="'+size+'" text-anchor="'+anchor+'" '+attr+'>'+val+'</text>';
const dash='stroke-dasharray="6 5"';
const stroke='paint-order="stroke" stroke="white" stroke-width="4" stroke-linejoin="round"';
const bold=stroke+' font-weight="700"';
function ticks(span,goal){
  const q=span/goal,b=10**Math.floor(Math.log10(q));
  return [1,2,2.5,5,10].find(x=>x*b>=q)*b;
}
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
function grid(g,w,h,assist){
 const [a,b,c,d]=g.box;
 const X=x=>(x-a)*w/(b-a),Y=y=>(d-y)*h/(d-c),P=([x,y])=>[X(x),Y(y)];
 const from=(x,y)=>[a+x*(b-a)/w,d-y*(d-c)/h];
 let dx=ticks(b-a,w/69),dy=ticks(d-c,h/45),piece='',axes='',curves='',notes='';
 const x0=clamp(X(0),0,w), y0=clamp(Y(0),0,h);
 const stepX=dx/2,stepY=dy/2;
 for(let i=Math.ceil(a/stepX);i<=b/stepX;i++){
   const x=X(i*stepX);
   piece+=path('M'+x+' 0V'+h,i%2?'#f5f3eb':'#e6e5dc',1);
   if(i&&i%2===0&&x>15&&x<w-28&&Math.abs(x-x0)>16)axes+=label(x,y0+18,fmt(i*stepX),'#676961',12,'middle',stroke);
 }
 for(let i=Math.ceil(c/stepY);i<=d/stepY;i++){
   const y=Y(i*stepY);
   piece+=path('M0 '+y+'H'+w,i%2?'#f5f3eb':'#e6e5dc',1);
   if(i&&i%2===0&&y>19&&y<h-9&&Math.abs(y-y0)>15)axes+=label(x0>=30?x0-9:x0+8,y+4,fmt(i*stepY),'#676961',12,x0>=30?'end':'start',stroke);
 }
 const ax='#95978f';
 axes+=path('M0 '+y0+'H'+(w-7)+'l-6 -3m6 3l-6 3M'+x0+' '+h+'V7l-3 6m3 -6l3 6',ax,1.3)
   +label(w-16,y0-10,g.xlabel||'x',ink,15,'middle',stroke+' font-style="italic"')
   +label(x0+14,19,'y',ink,15,'middle',stroke+' font-style="italic"');
 if(x0>18&&a<=0&&b>=0&&c<=0&&d>=0)axes+=label(x0-10,y0+17,0,'#676961',12,'end',stroke);
 if(g.poly?.length)piece+=polygon(g.poly.map(P),blue);
 if(g.shade){
   const [l,r]=g.shade,u=[],v=[];
   for(let i=0;i<=220;i++){
     let x=l+(r-l)*i/220,y=g.fs[0](x);
     if(Number.isFinite(y)){u.push(P([x,y]));v.push(P([x,g.base?g.base(x):0]))}
   }
   piece+=polygon(u.concat(v.reverse()),orange,.26);
 }
 for(const [x,width,y] of g.rects||[])piece+='<rect x="'+X(x)+'" y="'+Y(y)+'" width="'+(X(width)-X(0))+'" height="'+(Y(0)-Y(y))+'" fill="'+orange+'" fill-opacity=".22" stroke="'+orange+'"/>';
 for(const [i,f] of g.fs.entries()){
   let line='',last=null;
   for(let k=0;k<=w;k++){
     const x=a+(b-a)*k/w, y=Y(f(x));
     if(!Number.isFinite(y)||Math.abs(y)>h*6){last=null;continue}
     line+=(last===null||Math.abs(y-last)>h?'M':'L')+k+' '+y.toFixed(2);
     last=y;
   }
   curves+=path(line,colors[i],i?2.45:3.35,i===2?dash:'');
 }
 if(g.stairs)g.stairs.forEach((v,i)=>{
   curves+=path('M'+P([i-1,v])+'L'+P([i,v]),blue,3)+circle(X(i-1),Y(v),4,blue)+circle(X(i),Y(v),4,'white','stroke="'+blue+'" stroke-width="2"');
 });
 if(g.series){
   curves+=path('M'+g.series.map(P).join('L'),blue,1.6,dash)+g.series.map(p=>circle(...P(p),3,blue)).join('');
   g.pts=[g.series.at(-1).concat(1)];
 }
 if(g.cloud)curves+=g.cloud.map(p=>circle(...P(p),2.6,blue,'opacity=".46"')).join('');
 for(const line of g.lines||[])curves+=path('M'+line.map(P).join('L'),orange,2.6);
 if(g.tri&&assist){
   const [p,q]=g.pts.map(P),z=[q[0],p[1]];
   piece+=polygon([p,z,q],orange,.11);
   curves+=path('M'+p+'L'+z+'L'+q,orange,1.6,dash);
   if(Math.abs(q[0]-p[0])>48)notes+=label((p[0]+q[0])/2,p[1]+(q[1]<p[1]?20:-10),'h',orange,16,'middle',bold+' font-style="italic"');
   if(Math.abs(q[1]-p[1])>44)notes+=label(q[0]+(p[0]<q[0]?22:-22),(p[1]+q[1])/2,'Δy',orange,14,'middle',bold);
 }
 for(const [i,v] of (g.arrows||[]).entries()){
   const [x,y]=P(v),angle=Math.atan2(y-Y(0),x-X(0)),dx=12*Math.cos(angle),dy=12*Math.sin(angle);
   if(Math.hypot(x-X(0),y-Y(0))<2)continue;
   curves+=path('M'+P([0,0])+'L'+[x,y],colors[i],3)+polygon([[x,y],[x-dx-dy/2,y-dy+dx/2],[x-dx+dy/2,y-dy-dx/2]],colors[i],1);
 }
 for(const [i,p] of g.pts.entries()){
   const [x,y]=P(p),col=colors[p[2]||0],name=p[3];
   if(assist&&!g.tri&&!g.arrows&&!g.cloud&&g.pts.length<=2)curves+=path('M'+x+' '+Y(0)+'V'+y+'H'+X(0),col,1.2,dash);
   if(name){
     const s=i?1:-1;
     let title=name;
     if(g.tri&&w>465)title+=' ('+fmt(p[0])+', '+fmt(p[1])+')';
     notes+=label(clamp(x+s*20,s<0?(title.length>1?105:20):15,w-(s>0&&title.length>1?108:20)),clamp(y+(i? -14:-19),22,h-12),title,col,15,s<0?'end':'start',bold);
   }
   notes+=(name?circle(x,y,15,col,'fill-opacity=".14" data-point="'+i+'"'):'')+
     circle(x,y,name?7:5,p[4]?'white':col,'stroke="'+(p[4]?col:'white')+'" stroke-width="2.5" '+(name?'data-point="'+i+'"':''));
 }
 return {markup:piece+(assist?axes:'')+curves+notes,from};
}
function graphic(g,w,h,assist){
 if(g.type==='plot')return grid(g,w,h,assist);
 if(g.type==='vec'){
   const pts=[...g.arrows,...g.poly],extent=Math.max(1,...pts.flat().map(Math.abs))*1.3;
   const rx=extent*Math.max(w/h,1),ry=extent*Math.max(h/w,1);
   const lines=g.poly.length?[...g.lines,[g.poly[1],g.poly[2],g.poly[3]]]:g.lines;
   return grid({...g,lines,box:[-rx,rx,-ry,ry],fs:[],pts:g.drag?g.arrows.map((v,i)=>[...v,i,i?'v':'u']):[]},w,h,assist);
 }
 if(g.type==='field'){
   const a=w/h*2.5,box=[-a,a,-2.5,2.5];
   const base=grid({box,fs:[],pts:[]},w,h,assist);
   for(let i=-Math.floor(a*2)+1;i<Math.floor(a*2);i++)for(let j=-4;j<=4;j++){
     let x=i/2,y=j/2,u=x-g.k*y,v=y+g.k*x;
     if(i===0&&j===0)continue;
     const size=Math.min(h/14,Math.hypot(u,v)*h/45);
     base.markup+='<g transform="translate('+(w/2+x*h/5)+' '+(h/2-y*h/5)+') rotate('+(-Math.atan2(v,u)*180/Math.PI)+')">'+path('M0 0H'+size+'l-4 -3m4 3l-4 3',blue,1.8)+'</g>';
   }
   return base;
 }
 if(g.type==='cloud'){
   let seed=628,rand=()=>((seed=seed*16807%2147483647)/2147483647),cloud=[];
   for(let i=0;i<550;i++){
     const r=Math.sqrt(-2*Math.log(rand())),a=rand()*2*Math.PI,x=r*Math.cos(a);
     cloud.push([x,g.rho*x+Math.sqrt(1-g.rho**2)*r*Math.sin(a)]);
   }
   return grid({box:[-3.6,3.6,-3.6,3.6],fs:[],pts:[],cloud,lines:[[[-4,-4*g.rho],[4,4*g.rho]]]},w,h,assist);
 }
 let markup='';
 if(g.type==='bars'){
   const hi=Math.max(.001,g.limit,...g.values),lo=Math.min(0,...g.values),n=g.values.length,slot=(w-40)/n;
   const Y=v=>h-54-(h-106)*(v-lo)/(hi-lo),y=Y(0);
   for(let i=0;i<=4;i++)markup+=path('M16 '+(52+i*(h-106)/4)+'H'+(w-16),'#e1e8f2',1,dash);
   g.values.forEach((v,i)=>{
     const x=20+slot*(i+.5),bw=Math.min(86,slot*.71),col=i===g.focus?orange:blue;
     markup+='<rect x="'+(x-bw/2)+'" y="'+Math.min(Y(v),y)+'" width="'+bw+'" height="'+Math.abs(Y(v)-y)+'" rx="'+Math.min(5,bw/4)+'" fill="'+col+'" opacity=".87"/>';
     if(assist&&(slot>42||i===g.focus))markup+=label(x,Y(v)+(v<0?19:-10),fmt(v),col,13,'middle',bold);
     if(!(i%Math.ceil(30/slot)))markup+=label(x,h-20,g.labels[i],ink,slot<75?11:14);
   });
   markup+=path('M16 '+y+'H'+(w-16),'#9cabc1',1.4);
 }
 if(g.type==='sector'){
   const x=w/2,y=h/2,r=Math.min(w,h)*.39;
   markup=circle(x,y,r,'#edf2ff','stroke="#b2c7fd" stroke-width="2"');
   markup+=polygon([[x,y],...Array.from({length:181},(_,i)=>[x+r*Math.cos(g.theta*i/180),y-r*Math.sin(g.theta*i/180)])],blue,.78)+circle(x,y,4,ink);
   if(assist)markup+=label(x,y-12,Math.round(g.theta*180/Math.PI)+'°',ink,17,'middle',bold);
 }
 if(g.type==='surface'){
   let max=1;
   for(let x=-2;x<=2;x+=.25)for(let y=-2;y<=2;y+=.25)max=Math.max(max,Math.abs(g.f(x,y)));
   const point=(x,y)=>[w/2+(x*.14-y*.085)*w,h*(.56+.055*x+.065*y-.30*g.f(x,y)/max)];
   for(let k=0;k<2;k++)for(let i=-16;i<=16;i++){
     const f=(u)=>k?point(i/8,u):point(u,i/8);
     markup+=path('M'+times(61,j=>(j?'L':'')+f(j/15-2)),blue,1,'opacity=".58"');
   }
   markup+=path('M'+times(81,i=>(i?'L':'')+point(i/20-2,g.t)),orange,3.6);
   if(assist)markup+=label(20,30,'y = '+fmt(g.t),orange,16,'start',bold);
 }
 if(g.type==='dots'){
   const n=w<500?40:50,rows=1000/n,size=Math.min((w-30)/n,(h-57)/rows),l=(w-n*size)/2,u=(h-rows*size-26)/2;
   for(let i=0;i<1000;i++){
     const alert=i<g.tp+g.fp,col=i<g.tp?blue:alert?orange:i<g.tp+g.fp+g.missed?green:'#dbe2ed';
     markup+=circle(l+size*(.5+i%n),u+size*(.5+Math.floor(i/n)),size*.39,col,'opacity="'+(assist&&!alert?.1:1)+'"');
   }
   markup+=label(w/2,h-14,'每点 1 件　·　共 1,000 件　·　报警 '+(g.tp+g.fp)+' 件',ink,13);
 }
 return {markup};
}

// Subject frontispieces. The same set of sections becomes a wave, a
// transformed square or a bell curve. Keep the drawing out of the plot.
function art(subject){
 const ink='#234d93',accent='#e85822';
 const ticks=path('M15 98H465M240 9V187','#989e9d',.7,'stroke-dasharray="2 4"');
 const crosses=times(4,i=>{
   const x=i%2?465:15,y=i>1?172:24;
   return path('M'+(x-4)+' '+y+'h8m-4 -4v8','#8d948c',.85);
 });
 const sections=times(73,i=>{
   const u=i/36-1,x=240+153*u;
   const stroke='stroke="'+ink+'" stroke-width=".88" fill="none"';
   if(subject===0){
     const y=98-19*Math.sin(4*u),angle=75*u-22;
     return '<ellipse cx="'+x+'" cy="'+y+'" rx="27" ry="70" transform="rotate('+angle+' '+x+' '+y+')" '+stroke+'/>';
   }
   if(subject===1){
     return '<rect x="'+(x-50)+'" y="48" width="100" height="100" transform="rotate('+(112*u)+' '+x+' 98)" '+stroke+'/>';
   }
   const y=142+12*u,peak=122*Math.exp(-3*u*u);
   return path('M'+(x-60)+' '+y+'c36 0 34 -'+peak+' 60 -'+peak+'s24 '+peak+' 60 '+peak,ink,.85);
 });
 const point=subject===2?[240,20]:subject===1?[343,48]:[327,53];
 const marker=path('M'+point+(subject===2?'l48 12h46':'l43 -29h49'),accent,1.2)+circle(...point,5,accent,'stroke="#fffaf1" stroke-width="1.5"');
 const caption=label(448,181,['I  /  CALCULUS','II  /  LINEAR ALGEBRA','III  /  PROBABILITY'][subject],ink,10,'end','letter-spacing="1.6" font-family="Consolas,monospace"');
 return ticks+crosses+'<g class="sections">'+sections+'</g>'+marker+caption;
}

return {graphic,art};
})();
