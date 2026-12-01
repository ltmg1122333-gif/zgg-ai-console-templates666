(() => {
  'use strict';
  const {stages, channels, ranges} = window.FUNNEL_MOCK;
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const state = {stage:0, range:'7d', channel:null, expanded:false};
  const data = () => ranges[state.range].values;
  const sum = row => row.reduce((total,value) => total + value, 0);
  const percent = (value, base, digits=1) => base ? (value/base*100).toFixed(digits)+'%' : '—';
  const format = value => value.toLocaleString('zh-CN');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let frame, current = [], pinned = null;
  const stageNodes = stages.map((name,i) => {
    const node = document.createElement('article');
    node.className = 'stage';
    node.innerHTML = '<button class="choose"><span class="stageName"></span><span class="number">[<b></b><sup></sup>]</span></button><div class="rail"><i class="volume"></i></div><div class="channels"></div>';
    node.querySelector('.stageName').textContent = name;
    node.addEventListener('click',event => {if (!event.target.closest('.band')) selectStage(i)});
    channels.forEach((channel,c) => {
      const band = document.createElement('button');
      band.className = 'band';
      band.style.setProperty('--alpha',[1,.8,.6,.4,.25][c]);
      band.onpointerenter = event => {if(event.pointerType!=='touch') highlight(c,i)};
      band.onpointerleave = () => restore();
      band.onfocus = () => highlight(c,i);
      band.onblur = () => restore();
      band.onclick = () => {pinned = pinned?.c===c && pinned.i===i ? null : {c,i};restore()};
      node.querySelector('.channels').append(band);
      band.append(document.createElement('i'));
    });
    if(i<stages.length-1) node.insertAdjacentHTML('beforeend','<span class="loss"></span>');
    $('#funnel').append(node);
    return node;
  });
  function restore(){highlight(pinned?.c ?? null,pinned?.i ?? 0)}
  function highlight(c,i){
    state.channel = c;
    $('#funnel').classList.toggle('tracking',c!==null);
    stageNodes.forEach(node => node.querySelectorAll('.band').forEach((b,j)=>b.classList.toggle('on',j===c)));
    $('#context').textContent = c===null ? '选择渠道条，查看跨阶段转化' :
      channels[c]+' · 曝光至复购 '+percent(data()[4][c],data()[0][c],2)+(data()[i][c]<100?' · 样本不足，结论仅供参考':'');
  }
  function drawNumbers(values){
    current = values;
    values.forEach((n,i)=>{
      n=Math.round(n);
      const divisor=n>=1000000?1000000:n>=1000?1000:1;
      const node=stageNodes[i];
      node.querySelector('.number b').textContent=Number((n/divisor).toFixed(2));
      node.querySelector('sup').textContent=divisor===1?'':divisor===1000?'K':'M';
    });
  }
  function setRange(range){
    if(!Object.hasOwn(ranges,range)) return;
    state.range=range;
    const rows=data(), totals=rows.map(sum);
    all('[data-range]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.range===range));
    cancelAnimationFrame(frame);
    if(!current.length || reduce.matches) drawNumbers(totals);
    else {
      const from=current.slice(), start=performance.now();
      function tick(time){
        const t=Math.min(1,(time-start)/500);
        drawNumbers(totals.map((n,i)=>from[i]+(n-from[i])*(1-(1-t)**3)));
        if(t<1) frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    }
    const losses=totals.slice(1).map((n,i)=>totals[i]?1-n/totals[i]:0);
    const worst=losses.indexOf(Math.max(...losses));
    $('#worst').innerHTML='<strong>[−'+percent(losses[worst],1)+']</strong>'+stages[worst]+' → '+stages[worst+1];
    stageNodes.forEach((node,i)=>{
      node.querySelector('.choose').setAttribute('aria-label',stages[i]+' '+format(totals[i]));
      node.querySelector('.volume').style.width=Math.max(6,100*Math.log1p(99*totals[i]/(totals[0]||1))/Math.log(100))+'%';
      if(node.querySelector('.loss')) node.querySelector('.loss').textContent='−'+percent(losses[i],1);
      node.querySelectorAll('.band').forEach((b,c)=>{
        const value=rows[i][c], low=value<100;
        b.classList.toggle('low',low);
        b.style.setProperty('--w',percent(value,totals[i])==='—'?'0%':percent(value,totals[i]));
        b.title=stages[i]+' · '+channels[c]+' '+format(value)+(low?' · 样本不足，结论仅供参考':'');
        b.setAttribute('aria-label',b.title);
      });
    });
    selectStage(state.stage);restore();
  }
  function selectStage(i){
    if(!Number.isInteger(i)||!stages[i]) return;
    state.stage=i;
    stageNodes.forEach((node,j)=>{node.classList.toggle('selected',i===j);node.querySelector('.choose').setAttribute('aria-pressed',i===j)});
    $('#stageTitle').textContent=stages[i];
    $('#basis').textContent=i?'环节转化率 = '+stages[i]+'量 ÷ '+stages[i-1]+'量':'曝光为各渠道的起始基数';
    const body=$('tbody');
    body.replaceChildren();
    channels.forEach((name,c)=>{
      const row=body.insertRow(), n=data()[i][c];
      row.insertCell().innerHTML='<i class="swatch" style="--alpha:'+ [1,.8,.6,.4,.25][c]+'"></i>'+name+(n<100?'<span class="lowText">样本不足</span>':'');
      row.insertCell().textContent=format(n);
      row.insertCell().textContent=i?percent(n,data()[i-1][c]):'—';
    });
    if(!reduce.matches) body.animate([{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300});
    setSheet(state.expanded);
  }
  function setSheet(open){
    state.expanded=open;
    $('#detail').classList.toggle('expanded',open);
    $('#sheetBtn').setAttribute('aria-expanded',open);
    $('#sheetBtn').textContent=stages[state.stage]+' · 渠道明细　'+(open?'收起 ↓':'展开 ↑');
  }
  $('#sheetBtn').onclick=()=>setSheet(!state.expanded);
  let touchY;
  $('#sheetBtn').addEventListener('touchstart',e=>{touchY=e.changedTouches[0].clientY},{passive:true});
  $('#sheetBtn').addEventListener('touchend',e=>{
    const distance=e.changedTouches[0].clientY-touchY;
    if(Math.abs(distance)>25){e.preventDefault();setSheet(distance<0)}
  },{passive:false});
  all('[data-range]').forEach(b=>b.onclick=()=>setRange(b.dataset.range));
  const drawer=$('#drawer');
  $('#menu').onclick=()=>drawer.showModal();
  $('#close').onclick=()=>drawer.close();
  drawer.onclick=e=>{if(e.target===drawer && e.clientX>drawer.getBoundingClientRect().right) drawer.close()};
  $('#goChart').onclick=()=>{drawer.close();stageNodes[state.stage].querySelector('.choose').focus()};
  $('#goDetail').onclick=()=>{drawer.close();setSheet(true);$('#export').focus()};
  function reset(){pinned=null;state.stage=0;setSheet(false);setRange('7d')}
  $('#reset').onclick=()=>{drawer.close();reset()};
  $('#export').onclick=()=>{
    const i=state.stage;
    const lines=[['周期','阶段','渠道','阶段量','环节转化率'],...channels.map((c,j)=>[state.range,stages[i],c,data()[i][j],i?percent(data()[i][j],data()[i-1][j]):'—'])];
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(row=>row.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    link.download=stages[i]+'渠道明细-'+state.range+'.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    $('#context').textContent='已导出'+stages[i]+'渠道明细';
  };
  // 原创线刻漏斗：相同截面的椭圆沿曲线收束。
  for(let j=0;j<=36;j++){
    const t=j/36,x=42+300*t,y=53+32*Math.sin(t*Math.PI),r=45*(1-t)**2+10+12*t**5;
    const ring=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
    Object.entries({cx:x,cy:y,rx:r*.56,ry:r,fill:'none',stroke:'currentColor','stroke-width':1,transform:'rotate(-24 '+x+' '+y+')'}).forEach(([k,v])=>ring.setAttribute(k,v));
    $('#mesh').append(ring);
  }
  setRange('7d');
  window.App={state,setRange,selectStage,reset};
})();
