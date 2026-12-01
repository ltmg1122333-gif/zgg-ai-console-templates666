(() => {
  'use strict';
  const {base,corr,tags,initial,plans}=window.AUD_MOCK;
  const $=id=>document.getElementById(id);
  const state={selected:[...initial],coverage:0,packs:[],current:null};
  const format=n=>n.toLocaleString('zh-CN');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame, display=null, timer, drag=null, progress=0, dialogPack=null, serial=0;
  for(const group of [...new Set(tags.map(tag=>tag.group))]){
    const section=document.createElement('section');
    section.className='group';
    section.innerHTML='<h2></h2><div class="cards"></div>';
    section.firstChild.textContent=group;
    for(const tag of tags.filter(t=>t.group===group)){
      const index=tags.indexOf(tag), b=document.createElement('button');
      b.id=tag.id;b.className='tag glass'+(group==='排除'?' exclude':'');
      b.style.setProperty('--delay',(.4+.08*index)+'s');
      b.innerHTML='<small></small><b></b><i aria-hidden="true">'+(group==='排除'?'⊘':'✓')+'</i>';
      b.querySelector('small').textContent=String(index+1).padStart(2,'0');
      b.querySelector('b').textContent=tag.name;
      b.onclick=()=>select(state.selected.includes(tag.id)?state.selected.filter(id=>id!==tag.id):[...state.selected,tag.id]);
      section.lastChild.append(b);
    }
    $('tags').append(section);
  }
  function draw(value){
    display=value;
    $('total').textContent=format(Math.round(value));
    $('compact').textContent=(value/10000).toFixed(1)+' 万';
  }
  function count(target,ctr,cpm){
    cancelAnimationFrame(frame);
    const oldCtr=parseFloat($('ctr').textContent)||ctr;
    const oldCpm=parseFloat($('cpm').textContent.replace('¥',''))||cpm;
    function drawMetrics(t){
      $('ctr').textContent=(oldCtr+(ctr-oldCtr)*t).toFixed(1)+'%';
      $('cpm').textContent='¥ '+Math.round(oldCpm+(cpm-oldCpm)*t);
    }
    if(display===null||reduced.matches){draw(target);drawMetrics(1);return}
    const start=performance.now(), from=display;
    function tick(now){
      const t=Math.min(1,(now-start)/500);
      draw(from+(target-from)*(1-(1-t)**3));drawMetrics(t);
      if(t<1)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  function position(p,animate){
    progress=Math.max(0,Math.min(1,p));
    $('track').classList.toggle('return',animate);
    $('track').style.setProperty('--p',progress);
  }
  function slideState(){
    const generated=!!state.current,small=state.coverage<10000;
    drag=null;position(generated?1:0,true);
    $('thumb').disabled=small||generated;
    $('thumb').textContent=generated?'✓':'→';
    $('track').classList.toggle('off',small);
    $('push').hidden=!generated;$('caption').hidden=generated;
    document.querySelector('.chev').hidden=generated||small;
    $('caption').textContent=small?'覆盖不足 1 万，暂无法生成':'生成人群包';
    $('feedback').textContent=small?'人群过窄，可能难以起量':state.coverage>5000000?'人群过宽':'';
  }
  function select(ids){
    state.selected=tags.filter(t=>ids.includes(t.id)).map(t=>t.id);
    const selected=tags.filter(t=>state.selected.includes(t.id));
    const included=selected.filter(t=>t.group!=='排除'), excluded=selected.filter(t=>t.group==='排除');
    state.coverage=Math.round(selected.reduce((n,t)=>n*(t.group==='排除'?1-t.share:t.share),base*corr));
    state.current=null;
    tags.forEach(t=>$(t.id).setAttribute('aria-pressed',state.selected.includes(t.id)));
    document.querySelector('.panel').classList.toggle('narrow',state.coverage<10000);
    count(state.coverage,2+included.length*.4+excluded.length*.1,26+included.length*3+excluded.length);
    // 圆面积反映规模；最小半径保留极窄人群的可见性。
    const radii=[0,1,2].map(i=>{
      if(i===0)return 27+36*Math.sqrt(included[0]?.share??1);
      if(i===1)return 22+36*Math.sqrt(included[1]?.share??(state.coverage/(base*corr)));
      return included.length>2?18+32*Math.sqrt(included.slice(2).reduce((n,t)=>n*t.share,1)):0;
    });
    document.querySelectorAll('.orb').forEach((el,i)=>el.setAttribute('r',radii[i]));
    $('clipA').setAttribute('r',radii[0]);$('intersection').setAttribute('r',radii[1]);
    const cut=excluded.length?10+26*Math.sqrt(1-excluded.reduce((n,t)=>n*(1-t.share),1)):0;
    $('hole').setAttribute('r',cut);$('outline').setAttribute('r',cut);
    $('legend').textContent=(included.map(t=>t.name).join(' ∩ ')||'全量样本')+(excluded.length?' − '+excluded.map(t=>t.name).join('、'):'');
    slideState();
  }
  function renderPacks(){
    $('packs').replaceChildren();
    state.packs.slice().reverse().forEach(pack=>{
      const card=document.createElement('div');card.className='pack';
      const button=document.createElement('button');button.textContent=pack.name+' ↗';button.onclick=()=>choosePlan(pack);
      const note=document.createElement('small');note.textContent=format(pack.coverage)+' 人 · '+(pack.plan?'已推送至'+pack.plan:'待推送');
      card.append(button,note);$('packs').append(card);
    });
  }
  function generate(){
    if(state.coverage<10000||state.current)return;
    const name=tags.filter(t=>state.selected.includes(t.id)).map(t=>(t.group==='排除'?'排除':'')+t.name).join(' · ')||'全量人群';
    const pack={id:++serial,name,coverage:state.coverage,tags:[...state.selected],plan:null};
    state.packs.push(pack);state.current=pack;
    renderPacks();slideState();$('feedback').textContent='人群包已生成';$('push').focus({preventScroll:true});
  }
  function choosePlan(pack){
    dialogPack=pack;$('packName').textContent=pack.name;
    $('plans').showModal();
  }
  plans.forEach(name=>{
    const button=document.createElement('button');button.textContent=name;
    button.onclick=()=>{dialogPack.plan=name;renderPacks();$('plans').close();$('feedback').textContent='已模拟推送至「'+name+'」'};
    $('planList').append(button);
  });
  $('push').onclick=()=>choosePlan(state.current);
  $('close').onclick=()=>$('plans').close();
  const thumb=$('thumb');
  thumb.onpointerdown=e=>{
    if(thumb.disabled||e.button!==0||drag)return;
    drag={id:e.pointerId,x:e.clientX,travel:$('track').clientWidth-56};
    thumb.setPointerCapture(e.pointerId);
  };
  thumb.onpointermove=e=>{if(drag?.id===e.pointerId)position((e.clientX-drag.x)/drag.travel,false)};
  thumb.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const fraction=(e.clientX-drag.x)/drag.travel;drag=null;
    if(fraction>.85)generate();else position(0,true);
  };
  thumb.onlostpointercapture=thumb.onpointercancel=()=>{if(drag){drag=null;position(0,true)}};
  thumb.onclick=e=>{if(e.detail===0)generate()};
  $('mobile').onclick=()=>{
    const open=document.querySelector('.panel').classList.toggle('open');
    $('mobile').setAttribute('aria-expanded',open);
    $('mobile').querySelector('span').textContent=open?'收起 ▴':'维恩 ▾';
  };
  function stopVoice(){
    clearTimeout(timer);$('voice').classList.remove('busy');$('voice').disabled=false;$('voiceLabel').textContent='说出人群';
  }
  $('voice').onclick=()=>{
    $('voice').disabled=true;$('voice').classList.add('busy');$('voiceLabel').textContent='正在模拟识别…';
    $('voice').querySelectorAll('i').forEach(i=>i.style.setProperty('--speed',(.18+Math.random()*.24)+'s'));
    timer=setTimeout(()=>{stopVoice();select([...state.selected,'t1','t5']);$('voiceLabel').textContent='已识别：宝妈、夜间活跃'},2000);
  };
  function reset(){
    stopVoice();state.packs=[];serial=0;renderPacks();select(initial);
    if($('mobile').getAttribute('aria-expanded')==='true')$('mobile').click();
    $('feedback').textContent='已重置演示';
  }
  $('reset').onclick=reset;select(initial);
  window.App={state,select,reset};
})();
