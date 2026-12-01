(() => {
 'use strict';
 const data=window.TREND_MOCK,words=data.words,byId=new Map(words.map(w=>[w.id,w]));
 const $=s=>document.querySelector(s),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const state={nodes:words.map(w=>w.id),settled:false,selected:words[0].id,order:words.map(w=>w.id),pool:[],query:'',related:[],focused:false};
 let transition=null,endsAt=0,counter=0;
 const map=createTrendMap($('#sky'),data,state,select);
 function spark(values){
  const low=Math.min(...values),high=Math.max(...values),coords=values.map((v,i)=>[2+i*116/(values.length-1),32-28*(v-low)/(high-low||1)]);
  return '<svg aria-label="七天搜索趋势" class="spark" viewBox="0 0 120 36" preserveAspectRatio="none"><path d="M0 34H120" stroke="#cabfe62e"/><path d="M'+coords.map(p=>p.join(' ')).join('L')+'" fill="none" stroke="#aa8bff" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
 }
 function renderCards(intro=false){
  const deck=$('#deck');deck.replaceChildren();
  state.order.slice(0,3).forEach((id,i)=>{
   const w=byId.get(id),el=document.createElement('article');el.className='card'+(intro?' introcard':'');
   el.style.setProperty('--delay',i*120+'ms');if(i)el.setAttribute('aria-hidden','true');
   const pct=Math.round(w.change7d*100),links=data.links.filter(([a,b])=>a===id||b===id).length;
   el.innerHTML='<small>近 7 天</small><h2></h2><div class="stat">搜索量<b>'+(w.volume/10000).toFixed(1)+' 万</b></div><div class="stat">涨跌幅<b class="'+(pct<0?'down':'up')+'">'+(pct>0?'↑ ':pct<0?'↓ ':'持平 ')+Math.abs(pct)+'%</b></div><div class="stat">关联词<b>'+links+' 个</b></div>'+spark(w.trend);
   el.querySelector('h2').textContent=w.text;deck.append(el);
  });
  $('#position').textContent=String(words.findIndex(w=>w.id===state.selected)+1).padStart(2,'0')+' / '+words.length;
  const saved=state.pool.includes(state.selected);$('#save').disabled=saved;$('#save').textContent=saved?'✓ 已加入选词池':'＋ 加入选词池';
  $('#feedback').textContent='';
 }
 function select(id){
  if(!byId.has(id))return;if(transition){transition.cancel();transition=null;}
  const i=state.order.indexOf(id);state.order=state.order.slice(i).concat(state.order.slice(0,i));state.selected=id;
  map.focus(id);renderCards();
 }
 async function cycle(dir){
  if(transition)return;
  const next=dir>0?1:state.order.length-1;
  const top=$('.card'),back=$('.card:nth-child(2)');
  if(!reduced.matches){
   const anim=top.animate([{transform:top.style.transform||'none'},{transform:'translateX('+dir*130+'%) rotate('+dir*10+'deg)',opacity:0}],{duration:500,easing:'cubic-bezier(.22,1,.36,1)'});
   transition=anim;back.animate([{translate:'0 0'},{translate:'-16px -20px'}],{duration:500});
   try{await anim.finished;}catch{return;}if(transition!==anim)return;transition=null;
  }
  select(state.order[next]);
 }
 let gesture=null;
 $('#deck').onpointerdown=e=>{if(transition||e.button!==0)return;gesture={x:e.clientX,y:e.clientY};$('#deck').setPointerCapture(e.pointerId);};
 $('#deck').onpointermove=e=>{if(!gesture)return;const dx=e.clientX-gesture.x;if(Math.abs(dx)>6)$('.card').style.transform='translateX('+dx+'px) rotate('+dx*.035+'deg)';};
 $('#deck').onpointerup=e=>{if(!gesture)return;const dx=e.clientX-gesture.x;gesture=null;if(Math.abs(dx)>52)cycle(dx>0?1:-1);else $('.card').style.transform='';};
 $('#deck').onpointercancel=()=>{gesture=null;$('.card').style.transform='';};
 $('#next').onclick=()=>cycle(1);$('#prev').onclick=()=>cycle(-1);
 function countPool(){
  cancelAnimationFrame(counter);const target=state.pool.length,node=$('#pool b'),from=Number(node.textContent)||0,t0=performance.now();
  function advance(now){const p=reduced.matches?1:Math.min(1,(now-t0)/220);node.textContent=Math.round(from+(target-from)*p);if(p<1)counter=requestAnimationFrame(advance);}
  advance(t0);
 }
 $('#save').onclick=()=>{
  if(state.pool.includes(state.selected))return;
  state.pool.push(state.selected);countPool();renderCards();$('#feedback').textContent='已收藏「'+byId.get(state.selected).text+'」';
  if(!reduced.matches)$('#save').animate([{transform:'scale(.96)'},{transform:'scale(1.035)'},{transform:'scale(1)'}],260);
 };
 function poolList(){
  const host=$('#saved');host.replaceChildren();
  if(!state.pool.length){host.textContent='选词池为空，选中热词后可加入。';return;}
  state.pool.forEach(id=>{
   const row=document.createElement('div');row.className='savedrow';
   const open=document.createElement('button');open.textContent=byId.get(id).text;open.onclick=()=>{$('dialog').close();select(id);};
   const remove=document.createElement('button');remove.textContent='移出';remove.setAttribute('aria-label','移出'+open.textContent);remove.onclick=()=>{state.pool.splice(state.pool.indexOf(id),1);countPool();renderCards();poolList();};
   row.append(open,remove);host.append(row);
  });
 }
 $('#pool').onclick=()=>{poolList();$('dialog').showModal();};$('#close').onclick=()=>$('dialog').close();
 function search(){
  state.query=$('#search').value.trim();const matches=words.filter(w=>w.text.includes(state.query));
  $('#summary').textContent=state.query?'匹配 '+matches.length+' 个词':words.length+' 个词 · '+data.links.length+' 条关联';
  $('.noresults').hidden=matches.length!==0;
 }
 $('#search').oninput=search;$('#search').onkeydown=e=>{if(e.key==='Enter'){const w=words.find(w=>w.text.includes(state.query));if(w)select(w.id);}};
 $('#clear').onclick=()=>{$('#search').value='';search();$('#search').focus();};$('#overview').onclick=()=>{map.overview();$('#search').value='';search();};
 function clock(){
  let sec=Math.max(0,Math.ceil((endsAt-Date.now())/1000));const units=[86400,3600,60,1];
  units.forEach((unit,i)=>{const val=Math.floor(sec/unit);sec%=unit;$('#clock').children[i].firstChild.textContent=String(val).padStart(2,'0');});
 }
 function reset(){
  if(transition){transition.cancel();transition=null;}
  gesture=null;state.order=words.map(w=>w.id);state.selected=state.order[0];state.pool=[];state.focused=false;state.related=[];
  const duration=/^\+(\d+)d(\d+)h$/.exec(data.window.endsAt);
  endsAt=Date.now()+(Number(duration[1])*24+Number(duration[2]))*3600000;
  $('#search').value='';search();map.reset();renderCards(true);countPool();clock();
 }
 $('#clock').innerHTML=['天','时','分','秒'].map((unit,i)=>'<span style="--alpha:'+(.72+i*.06)+'"><b></b> '+unit+'</span>').join('');
 $('#reset').onclick=reset;reset();setInterval(clock,1000);
 window.App={state,select,reset,cycle};
})();
