(() => {
 'use strict';
 const {rivals,failedId}=window.RIVAL_MOCK;
 const $=s=>document.querySelector(s);
 const last=rivals[0].series.length-1;
 const state={hour:last,days:7,selected:null,view:'wall',playing:false,alerts:[],failed:failedId,retrying:false};
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const events=[],cards=new Map(),stats=new Map();
 let frame=0,retryTimer=0;
 const stamp=t=>new Date(t).toISOString().slice(5,16).replace('T',' ');
 const first=()=>last+1-state.days*24;
 const fmt=p=>Number.isInteger(p)?String(p):p.toFixed(1);
 const ratio=(a,b)=>(a-b)/b*100;
 const signed=v=>(v>0?'↑ ':v<0?'↓ ':'持平 ')+Math.abs(v).toFixed(1)+'%';
 function motion(el,frames,ms){if(!reduced.matches)el.animate(frames,{duration:ms,easing:'ease-out'});}
 for(const r of rivals){
  let changes=0;
  stats.set(r.id,r.series.map((s,i)=>{
   const prev=r.series[Math.max(0,i-1)];
   if(s.price!==prev.price||s.rating!==prev.rating||s.imgChange)changes++;
   const drop=ratio(s.price,prev.price);
   if(drop< -5)events.push({id:r.id,name:r.name,hour:i,drop,t:s.t});
   return changes;
  }));
 }
 events.sort((a,b)=>b.hour-a.hour);
 function makeCards(){
  $('#wall').replaceChildren();cards.clear();
  rivals.forEach((r,i)=>{
   const el=document.createElement('article');el.className='card enter';el.dataset.id=r.id;el.style.setProperty('--delay',(150+i*120)+'ms');
   el.innerHTML='<div class="art"></div><div class="shade"></div><span class="badge glass"></span><div class="data"><small></small><b class="price"></b><span class="delta"></span></div><div class="word"><b></b></div><button class="hit"></button><button class="more glass" aria-label="查看详情">⋯</button><button class="retry" hidden></button>';
   el.querySelector('.word b').textContent=r.name;el.querySelector('.hit').setAttribute('aria-label',r.name+' '+r.title+'详情');
   el.querySelector('.hit').onclick=el.querySelector('.more').onclick=()=>select(r.id);
   el.querySelector('.retry').onclick=retry;
   $('#wall').append(el);cards.set(r.id,el);
  });
 }
 function displayPrice(node,value,animate){
  if(node.dataset.target===String(value))return;
  const from=Number(node.dataset.shown||value);node.dataset.target=value;
  cancelAnimationFrame(node.frame);
  function set(n){node.dataset.shown=n;node.textContent='¥'+fmt(Math.round(n*10)/10);}
  if(!animate||reduced.matches){set(value);return;}
  const start=performance.now();
  function step(t){const p=Math.min(1,(t-start)/160);set(from+(value-from)*p);if(p<1)node.frame=requestAnimationFrame(step);}
  node.frame=requestAnimationFrame(step);
 }
 function render(animate=false,previous=state.hour){
  const h=state.hour,rank=[...rivals].sort((a,b)=>b.series[h].sales-a.series[h].sales);
  for(const r of rivals){
   const el=cards.get(r.id),s=r.series[h],base=r.series[first()],delta=ratio(s.price,base.price);
   el.classList.toggle('selected',r.id===state.selected);el.classList.toggle('failed',state.failed===r.id);
   el.querySelector('.badge').textContent=(stats.get(r.id)[h]-stats.get(r.id)[first()])+' 次变动';
   el.querySelector('.data small').textContent=r.title+' · 销量 #'+(rank.indexOf(r)+1);
   displayPrice(el.querySelector('.price'),s.price,animate);
   const pill=el.querySelector('.delta');pill.textContent=signed(delta);pill.className='delta '+(delta<0?'down':delta>0?'up':'');
   if(el.dataset.revision!==String(s.revision)){
    el.querySelector('.art').innerHTML=RivalScene.render(r,s.revision);el.dataset.revision=s.revision;
   }
   const retryButton=el.querySelector('.retry');retryButton.hidden=state.failed!==r.id;retryButton.disabled=state.retrying;retryButton.textContent=state.retrying?'采集中…':'采集失败 · 重试';
   if(animate && r.series[previous].price!==s.price)motion(el,[{boxShadow:'inset 0 0 0 1px #ff6b5e',outline:'1px solid #ff6b5e'},{outline:'1px solid transparent'}],600);
  }
  const count=state.alerts.length;state.alerts=events.filter(e=>e.hour>=first()&&e.hour<=h);
  $('#count').textContent=state.alerts.length;if(animate&&state.alerts.length>count)motion($('#alerts'),[{transform:'scale(.94)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],300);
  $('#clock').textContent=stamp(rivals[0].series[h].t);$('#scrub').value=h;$('#scrub').setAttribute('aria-valuetext',$('#clock').textContent);
  $('.ruler').style.setProperty('--pos',(100*(h-first())/(last-first()))+'%');
  if(state.selected)renderDetail();
 }
 function rangeUI(){
  document.querySelectorAll('[data-days]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.days)===state.days)));
  const start=first();$('#scrub').min=start;$('#scrub').max=last;
  $('.ruler').style.setProperty('--hour',(100/(last-start+1))+'%');
  const tags=state.days===1?[0,6,12,18,23]:Array.from({length:state.days},(_,i)=>24*i);
  $('#ticks').innerHTML=tags.map(n=>'<span>'+stamp(rivals[0].series[start+n].t).slice(state.days===1?6:0,state.days===1?11:5)+'</span>').join('');
  $('#rangeText').textContent=stamp(rivals[0].series[start].t).slice(0,5)+' — '+stamp(rivals[0].series[last].t).slice(0,5);
 }
 function stop(){cancelAnimationFrame(frame);state.playing=false;$('#play').textContent='▶';$('#play').setAttribute('aria-label','播放');}
 function hour(n,animate){const old=state.hour;state.hour=Math.min(last,Math.max(first(),Math.round(n)));if(old!==state.hour)render(animate,old);}
 function seek(f){if(!Number.isFinite(f))return;stop();hour(first()+(last-first())*Math.max(0,Math.min(1,f)),false);}
 function play(){
  if(state.playing){stop();return;}
  if(state.hour===last)seek(0);
  state.playing=true;$('#play').textContent='Ⅱ';$('#play').setAttribute('aria-label','暂停');
  const start=performance.now(),base=state.hour,span=last-first();
  function step(t){hour(base+(t-start)*span/8000,true);if(state.hour===last){stop();return;}frame=requestAnimationFrame(step);}
  frame=requestAnimationFrame(step);
 }
 function select(id){
  if(!cards.has(id))return;
  const el=$('#detail');state.selected=id;$('#workspace').classList.add('open');el.hidden=false;el.classList.add('shown');render();$('#dismiss').focus({preventScroll:true});
 }
 function closeDetail(restore=true){
  const old=state.selected;state.selected=null;$('#workspace').classList.remove('open');$('#detail').hidden=true;$('#detail').classList.remove('shown');
  if(old){cards.get(old).classList.remove('selected');if(restore)cards.get(old).querySelector('.hit').focus({preventScroll:true});}
 }
 function graph(points,field){
  const vals=points.map(p=>p[field]),min=Math.min(...vals),max=Math.max(...vals),n=points.length;
  const x=i=>3+294*i/Math.max(1,n-1),y=v=>98-80*(v-min)/Math.max(1,max-min);
  let content=[22,60,98].map(v=>'<path d="M0 '+v+'h300" stroke="#fff2" stroke-dasharray="2 4"/>').join('');
  if(field==='price'){
   content+=vals.slice(1).map((v,i)=>'<path d="M'+x(i)+' '+y(vals[i])+'L'+x(i+1)+' '+y(v)+'" fill="none" stroke="'+(v<vals[i]?'#ff6b5e':'#fffc')+'" stroke-width="2"/>').join('');
   content+='<circle cx="'+x(n-1)+'" cy="'+y(vals[n-1])+'" r="3" fill="#ffd166"/>';
  }else{
   const bins=Math.min(n,28);
   for(let i=0;i<bins;i++){const part=vals.slice(Math.floor(i*n/bins),Math.floor((i+1)*n/bins)),v=part.reduce((a,b)=>a+b,0)/part.length,h=85*v/Math.max(1,max);content+='<rect x="'+(i*300/bins)+'" y="'+(100-h)+'" width="'+(300/bins*.65)+'" height="'+h+'" fill="#b7c7d4"/>';}
  }
  return '<svg aria-hidden="true" class="detailgraph" viewBox="0 0 300 120" preserveAspectRatio="none">'+content+'</svg>';
 }
 function renderDetail(){
  const r=rivals.find(i=>i.id===state.selected),points=r.series.slice(first(),state.hour+1),s=points.at(-1);
  const el=$('#detail');
  if(el.dataset.active!==r.id||!el.firstChild){
   el.innerHTML='<div class="bar"><div><small>竞品详情</small><h2></h2></div><button id="dismiss" aria-label="关闭详情">×</button></div><div id="charts"></div>';
   el.querySelector('h2').textContent=r.name+' · '+r.title;el.dataset.active=r.id;$('#dismiss').onclick=()=>closeDetail();
  }
  const photos=points.filter((p,i)=>!i||p.imgChange);
  $('#charts').innerHTML='<div class="metricrow">价格走势 <b>¥'+s.price+'</b></div>'+graph(points,'price')+'<div class="metricrow">小时销量 <b>'+s.sales+' 件</b></div>'+graph(points,'sales')+'<div class="metricrow">评分 <b>'+points[0].rating.toFixed(1)+' → '+s.rating.toFixed(1)+'</b></div><h3 class="section">主图记录</h3><div class="history">'+photos.map(p=>'<figure>'+RivalScene.render(r,p.revision)+'<figcaption>'+stamp(p.t)+'</figcaption></figure>').join('')+'</div>';
 }
 function retry(){if(state.retrying||!state.failed)return;state.retrying=true;render();retryTimer=setTimeout(()=>{state.failed=null;state.retrying=false;render();},1000);}
 function view(v){state.view=v;$('#wall').classList.toggle('list',v==='list');document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===v)));}
 function reset(){stop();clearTimeout(retryTimer);closeDetail(false);state.days=7;state.hour=last;state.failed=failedId;state.retrying=false;view('wall');rangeUI();render();}
 makeCards();reset();
 if(!reduced.matches)motion($('#needle'),[{left:'0%'},{left:'100%'}],900);
 $('#play').onclick=play;$('#reset').onclick=reset;
 $('#scrub').oninput=e=>{stop();hour(Number(e.target.value),false);};
 $('#period').onclick=e=>{const b=e.target.closest('[data-days]');if(!b)return;stop();state.days=Number(b.dataset.days);state.hour=last;rangeUI();render();};
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
 $('#alerts').onclick=()=>{
  stop();$('#log').replaceChildren();for(const e of state.alerts){
   const b=document.createElement('button');b.className='logitem';b.textContent=e.name+' 降价 '+Math.abs(e.drop).toFixed(1)+'% · '+stamp(e.t);
   b.onclick=()=>{$('#alertsDialog').close();hour(e.hour,false);select(e.id);};$('#log').append(b);
  }
  if(!state.alerts.length)$('#log').textContent='当前时间范围内还没有超过 5% 的降价。';
  $('#alertsDialog').showModal();
 };
 $('#closeAlerts').onclick=()=>$('#alertsDialog').close();
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#alertsDialog').open&&state.selected)closeDetail();});
 window.App={state,seek,select,play,reset};
})();
