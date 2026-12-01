// 坐标在画布内按 CSS 像素计算，DPR 只用于输出分辨率。
window.createTrendMap=function(canvas,data,state,onSelect){
 const ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const nodes=data.words.map((word,i)=>({word,i,x:0,y:0,vx:0,vy:0})),byId=new Map(nodes.map(n=>[n.word.id,n]));
 const links=data.links.map(([a,b,weight])=>[byId.get(a),byId.get(b),weight]);
 const centers=[[.30,.35],[.62,.24],[.81,.49],[.67,.73],[.34,.74],[.14,.55]];
 let width=1,height=1,steps=0,born=performance.now(),focusTime=0,zoom=1,zoomFrom=1,zoomTime=-1000,hover=null,drag=null,pinch=0,zoomStart=1,frame=0;
 const fingers=new Map();
 const related=id=>links.filter(([a,b])=>a.word.id===id||b.word.id===id).map(([a,b])=>a.word.id===id?b:a);
 const bounds=(n,min,max)=>Math.max(min,Math.min(max,n));
 function place(){
  width=canvas.clientWidth;height=canvas.clientHeight;
  const dpr=devicePixelRatio||1;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  nodes.forEach(n=>{
   const group=n.word.cluster,k=n.i%6,c=centers[group],angle=k*1.2566+group*.8;
   n.ax=c[0]*width+(k?Math.cos(angle)*width*.076:0);
   n.ay=36+c[1]*(height-84)+(k?Math.sin(angle)*height*.10:0);
   n.radius=6+22*(Math.sqrt(n.word.volume)-Math.sqrt(9000))/(Math.sqrt(124000)-Math.sqrt(9000));
   n.x=n.ax;n.y=n.ay;n.vx=n.vy=0;
  });
  restart();
 }
 function restart(){steps=0;state.settled=false;}
 function physics(){
  for(const n of nodes){n.vx+=(n.ax-n.x)*.025;n.vy+=(n.ay-n.y)*.025;}
  for(const [a,b,w] of links){
   const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
   const f=(d-Math.min(width,height)*.14)*.0015*w/d;a.vx+=dx*f;b.vx-=dx*f;a.vy+=dy*f;b.vy-=dy*f;
  }
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
   const a=nodes[i],b=nodes[j],dx=a.x-b.x||.01,dy=a.y-b.y,d=Math.max(1,Math.hypot(dx,dy)),f=Math.min(1.4,90/(d*d))/d;
   a.vx+=dx*f;b.vx-=dx*f;a.vy+=dy*f;b.vy-=dy*f;
  }
  for(const n of nodes){if(drag?.node===n)continue;n.x=bounds(n.x+(n.vx*=.78),18,width-18);n.y=bounds(n.y+(n.vy*=.78),45,height-48);}
 }
 function screen(n,t){
  const entering=reduce.matches?1:1-Math.pow(1-bounds((t-born)/900,0,1),3);
  let x=n.x,y=n.y;
  if(state.focused&&state.related.includes(n.word.id)){
   const parent=byId.get(state.selected),p=bounds((t-focusTime)/600,0,1),f=reduce.matches?1.15:1.15*(1-Math.exp(-5*p)*Math.cos(7*p));
   x=bounds(parent.x+(x-parent.x)*f,20,width-20);y=bounds(parent.y+(y-parent.y)*f,46,height-45);
  }
  return [width/2+(x-width/2)*zoom*entering,height/2+(y-height/2)*zoom*entering];
 }
 function draw(t){
  if(steps<300){for(let i=0;i<6;i++)physics();steps+=6;if(steps>=300)state.settled=true;}
  if(t<zoomTime+700)zoom=1+(zoomFrom-1)*Math.pow(1-bounds((t-zoomTime)/700,0,1),3);
  ctx.clearRect(0,0,width,height);
  for(let i=1;i<=130;i++){ctx.fillStyle=i%4?'#cabfe63d':'#e9e4f67d';ctx.fillRect((i*113.7+i*i*.77)%width,(i*61.3+i*i*1.31)%height,i%4?1:1.6,1);}
  const focus=hover?.word.id||(state.focused?state.selected:null);
  const neighbors=new Set(focus?related(focus).map(n=>n.word.id):[]);
  for(const [a,b] of links){const ap=screen(a,t),bp=screen(b,t);ctx.strokeStyle=focus&&(a.word.id===focus||b.word.id===focus)?'#aa89ffcc':'#7f52ef40';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(...ap);ctx.lineTo(...bp);ctx.stroke();}
  const query=state.query;
  for(const n of nodes){
   const [x,y]=screen(n,t),w=n.word,isFocus=w.id===focus;
   const r=n.radius*(width<430?.67:1)*(isFocus?1.4:1)*Math.sqrt(zoom);
   const dim=(query&&!w.text.includes(query))||(focus&&!isFocus&&!neighbors.has(w.id));
   const brightness=bounds(.76+w.change7d*.5,.64,1);
   ctx.globalAlpha=(dim?.28:1)*brightness*(reduce.matches?1:.85+.15*Math.sin(t/(500+n.i*9)+n.i));
   const glow=ctx.createRadialGradient(x,y,0,x,y,r);
   glow.addColorStop(0,'#fff');glow.addColorStop(.18,w.change7d<0?'#ff94a2':'#d6bbff');glow.addColorStop(.43,'#7f52ef');glow.addColorStop(1,'#7f52ef00');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle=w.change7d>0?'#9be3a988':w.change7d<0?'#ff7a8aaa':'#cabfe688';ctx.beginPath();ctx.arc(x,y,r*.6,0,Math.PI*2);ctx.stroke();
   if(isFocus){const pulse=reduce.matches?0:Math.sin(t/290)*.09;ctx.strokeStyle='#ba96ff';ctx.beginPath();ctx.arc(x,y,r*(.92+pulse),0,2*Math.PI);ctx.stroke();}
   if(state.pool.includes(w.id)){ctx.fillStyle='#9be3a9';ctx.font='bold 14px sans-serif';ctx.fillText('✓',x+r*.55,y-r*.45);}
  }
  ctx.globalAlpha=1;const used=[];
  const priority=n=>n.word.id===focus?10:query&&n.word.text.includes(query)?8:neighbors.has(n.word.id)?6:n.i%6===0?4:0;
  for(const n of [...nodes].sort((a,b)=>priority(b)-priority(a))){
   const p=priority(n);if(width<500&&!p)continue;
   const [x,y]=screen(n,t),size=p>=4?13:11;ctx.font=(p>=4?'600 ':'400 ')+size+'px Inter, sans-serif';
   const tw=ctx.measureText(n.word.text).width,left=bounds(x-tw/2,3,width-tw-3),top=y+n.radius*(width<430?.6:.85)+3;
   if(top<40||top>height-48||used.some(b=>left<b.x+b.w+4&&left+tw+4>b.x&&top<b.y+size+4&&top+size+4>b.y))continue;
   used.push({x:left,y:top,w:tw});ctx.fillStyle=query&&!n.word.text.includes(query)?'#897e9f':p?'#ede6fa':'#b5a7ca';ctx.fillText(n.word.text,left,top+size);
  }
  frame=requestAnimationFrame(draw);
 }
 function point(e){const box=canvas.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top];}
 function hit(pt){let best=null,dist=Infinity;for(const n of nodes){const [x,y]=screen(n,performance.now()),d=Math.hypot(x-pt[0],y-pt[1]);if(d<Math.max(15,n.radius)&&d<dist){dist=d;best=n;}}return best;}
 function pinchDistance(){const [a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1]);}
 canvas.onpointerdown=e=>{const pt=point(e);fingers.set(e.pointerId,pt);canvas.setPointerCapture(e.pointerId);if(fingers.size===2){pinch=pinchDistance();zoomStart=zoom;drag=null;}else drag={node:hit(pt),start:pt,moved:false};};
 canvas.onpointermove=e=>{
  const pt=point(e);if(!fingers.has(e.pointerId)){hover=hit(pt);canvas.style.cursor=hover?'pointer':'default';return;}
  fingers.set(e.pointerId,pt);if(fingers.size>=2&&pinch){zoomTime=-1000;zoom=bounds(zoomStart*pinchDistance()/pinch,.75,2.6);return;}
  if(!drag?.node)return;if(Math.hypot(pt[0]-drag.start[0],pt[1]-drag.start[1])>4)drag.moved=true;
  if(drag.moved){const n=drag.node;n.ax=n.x=width/2+(pt[0]-width/2)/zoom;n.ay=n.y=height/2+(pt[1]-height/2)/zoom;restart();}
 };
 canvas.onpointerup=e=>{if(drag?.node&&!drag.moved)onSelect(drag.node.word.id);fingers.delete(e.pointerId);drag=null;pinch=0;};
 canvas.onpointercancel=e=>{fingers.delete(e.pointerId);drag=null;pinch=0;};canvas.onpointerleave=()=>hover=null;
 function overview(){if(reduce.matches)zoom=1;else{zoomFrom=zoom===1?1.06:zoom;zoomTime=performance.now();}state.focused=false;state.related=[];hover=null;}
 canvas.ondblclick=e=>{if(!hit(point(e)))overview();};
 canvas.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Enter','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home')return overview();const i=nodes.findIndex(n=>n.word.id===state.selected);onSelect(nodes[(i+(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0)+nodes.length)%nodes.length].word.id);};
 new ResizeObserver(place).observe(canvas);place();frame=requestAnimationFrame(draw);
 return {focus(id){state.focused=true;state.related=related(id).map(n=>n.word.id);focusTime=performance.now();},overview,reset(){born=performance.now();hover=null;zoom=1;zoomTime=-1000;overview();place();}};
};
